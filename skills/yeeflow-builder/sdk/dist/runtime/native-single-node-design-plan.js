import { NativeDesignPlanNodeStatus, NativeDesignPlanTree, NativeDesignPlanValidator, createNativeDesignPlanContract, createNativePlanRef, NativeDesignPlanAgentTypes, NativeBusinessChatDomains, resolveNativeAppPlanRequirements, isNativeDesignPlanAppChild, nativeDesignObjectRefEquals, NativeAppExecutionPlan, nativeSingleNodeInputHashJsonType, readNativeServicePortalUserFormChanges, validateNativeAkAgentTemperatureValue, validateCompleteNativeAkAgentModel, validateNativeCallApiConnectionDetails, validateNativeApiConnectionConfig, nativeDesignPlanBlank, resolveNativeDesignPlanCopilotTargets, NativeResourcePermissionChanges, NativeConnectionConfigurationBuilderCore, serializeNativeJson, deserializeNativeJson, nativeSingleNodeExecutionInstructions, nativeDesignPlanJsonPolicy, NativeJsonDomNode, nativeListObject as n, mapNativeListSequence as select, filterNativeListSequence as where, anyNativeListSequence as any } from '../core/index.js';
import { nativePlanRefEquals, NativePlanConfirmationStatus, nativePlanRefJsonType } from '../contracts/native-task-runtime-state.js';
import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { trimBuilderWhitespace } from '../contracts/text.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { validateCompleteNativeAkAgentApplicationSource } from './ak-agent-native-application-sources.js';
function invalid(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** All four original SingleNodeDesignPlan methods, including both CompleteAsync bodies and their original continuation/save order. */
export class NativeSingleNodeDesignPlanRuntime {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    Is(error, family) {
        return error instanceof NativeChildRuntimeError && error.exceptionType === family || this.Bindings.ExceptionIs(error, family);
    }
    Reject(code, error) { return NativeToolExecutionResult.Reject(code, this.Bindings.ExceptionMessage(error)); }
    async CompleteAsync(context, tree, node, requirements, draft, cancellationToken, copilotDeployments = null) {
        const supportedPlanners = [NativeDesignPlanAgentTypes.DocumentLibrary, NativeDesignPlanAgentTypes.Dashboard, NativeDesignPlanAgentTypes.FormReport,
            NativeDesignPlanAgentTypes.DataListField, NativeDesignPlanAgentTypes.AkAgent, NativeDesignPlanAgentTypes.DataReport,
            NativeDesignPlanAgentTypes.Knowledge, NativeDesignPlanAgentTypes.CustomService, NativeDesignPlanAgentTypes.Connection,
            NativeDesignPlanAgentTypes.ServicePortal];
        if (!supportedPlanners.includes(this.Bindings.Task(context).AgentType))
            return NativeToolExecutionResult.Reject('single_plan_node_required', 'This planner requires its own domain completion handler.');
        const domain = NativeBusinessChatDomains.GetPlanDomain(this.Bindings.Task(context).AgentType);
        const update = n(draft).AkAgentUpdate;
        if (update !== null) {
            if (domain !== 'akagent' || NativeAppExecutionPlan.Target(tree, node) === null)
                return NativeToolExecutionResult.Reject('invalid_agent_update', 'akAgentUpdate requires an existing Agent/Copilot target.');
            try {
                update.Validate(await this.Bindings.Execution.BaselineAsync(context, tree, node, this.Bindings.AgentDefinitionClrType, cancellationToken) ?? invalid('The Agent update baseline is unavailable.'));
            }
            catch (error) {
                if (this.Is(error, 'InvalidDataException'))
                    return this.Reject('invalid_agent_update', error);
                throw error;
            }
        }
        const applications = draft.AccessAppResourceSources;
        if (applications !== null) {
            if (domain !== 'akagent' || applications.length === 0 || applications.some(item => item === null)
                || this.UniqueApplicationCount(applications) !== applications.length)
                return NativeToolExecutionResult.Reject('invalid_access_app_resource_sources', 'Use unique application query results only in an AkAgent Access App Resources plan.');
            try {
                for (const application of applications)
                    validateCompleteNativeAkAgentApplicationSource(n(application));
            }
            catch (error) {
                if (this.Is(error, 'InvalidOperationException'))
                    return this.Reject('invalid_access_app_resource_sources', error);
                throw error;
            }
        }
        const model = draft.AkAgentModel;
        if (model !== null) {
            if (domain !== 'akagent')
                return NativeToolExecutionResult.Reject('invalid_agent_model', 'Only Agent/Copilot plans may specify akAgentModel.');
            try {
                validateCompleteNativeAkAgentModel(model);
                const temperature = model.Temperature;
                if (temperature !== null) {
                    const baseline = await this.Bindings.Execution.BaselineAsync(context, tree, node, this.Bindings.AgentDefinitionClrType, cancellationToken);
                    if (temperature !== (baseline === null ? null : n(n(baseline.Draft).Model).Temperature))
                        validateNativeAkAgentTemperatureValue(temperature, draft.AkAgentModelAllowTemperature);
                }
            }
            catch (error) {
                if (this.Is(error, 'InvalidDataException'))
                    return this.Reject('invalid_agent_model', error);
                throw error;
            }
        }
        if (draft.AkAgentModelAllowTemperature !== null && (domain !== 'akagent' || draft.AkAgentModel === null))
            return NativeToolExecutionResult.Reject('invalid_agent_model', 'AllowTemperature requires the selected Agent model configuration.');
        if (draft.AkAgentType !== null && (domain !== 'akagent' || draft.AkAgentType !== 0 && draft.AkAgentType !== 1))
            return NativeToolExecutionResult.Reject('invalid_agent_type', 'Only AkAgent plans may specify akAgentType: 0 Agent or 1 Copilot.');
        if (domain === 'akagent' && isNativeDesignPlanAppChild(tree, node)) {
            if (draft.AkAgentType !== 0 && draft.AkAgentType !== 1)
                return NativeToolExecutionResult.Reject('invalid_agent_type', 'Application Agent plans must fix akAgentType: 0 Agent or 1 Copilot.');
            const baseline = await this.Bindings.Baselines.ResolveAsync(context, tree, node, cancellationToken);
            if (baseline !== null && this.ReadAgentBaseline(baseline)?.Type !== draft.AkAgentType)
                return NativeToolExecutionResult.Reject('invalid_agent_type', 'Preserve the existing Agent or Copilot type.');
        }
        if (copilotDeployments !== null) {
            if (domain !== 'akagent' || !(draft.AkAgentType === 1 || n(tree.Revision).EntryAgentType === 'CopilotChatAgent'))
                return NativeToolExecutionResult.Reject('invalid_copilot_deployment', 'Only Copilot plans may configure application deployment.');
            try {
                resolveNativeDesignPlanCopilotTargets(null, copilotDeployments);
            }
            catch (error) {
                if (this.Is(error, 'InvalidDataException'))
                    return this.Reject('invalid_copilot_deployment', error);
                throw error;
            }
        }
        const connections = draft.CallApiConnections;
        if (connections !== null && connections.length > 0) {
            if (domain !== 'akagent' || connections.some(item => item === null) || new Set(connections.map(item => n(item).Id)).size !== connections.length)
                return NativeToolExecutionResult.Reject('invalid_call_api_connections', 'Use unique connection query details only in an AkAgent plan.');
            try {
                for (const connection of connections) {
                    validateNativeCallApiConnectionDetails(n(connection));
                    const config = connection.Config;
                    if (config !== null)
                        validateNativeApiConnectionConfig(config);
                }
            }
            catch (error) {
                if (this.Is(error, 'InvalidOperationException'))
                    return this.Reject('invalid_call_api_connections', error);
                throw error;
            }
        }
        return this.CompleteDomainAsync(context, tree, node, requirements, draft, domain, () => null, value => createNativeDesignPlanContract({ ResourceRefs: value.ResourceRefs, AccessAppResourceSources: value.AccessAppResourceSources,
            CallApiConnections: value.CallApiConnections, AkAgentModel: value.AkAgentModel, AkAgentModelAllowTemperature: value.AkAgentModelAllowTemperature,
            AkAgentUpdate: value.AkAgentUpdate, ConnectionConfiguration: value.ConnectionConfiguration, ServicePortalSections: value.ServicePortalSections,
            ServicePortalDomain: value.ServicePortalDomain, ServicePortalType: value.ServicePortalType, ServicePortalStatus: value.ServicePortalStatus,
            CopilotDeployments: copilotDeployments, AkAgentType: value.AkAgentType }), cancellationToken);
    }
    /** Original internal overload callbacks are explicit inputs; every surrounding business branch executes here. */
    async CompleteDomainAsync(context, tree, node, requirements, draft, domain, validateDomain, createContract, cancellationToken) {
        if (n(node).Kind !== domain + '-plan' || !isNativeDesignPlanAppChild(tree, node)
            && (node.ParentNodeId !== null || n(tree.Nodes).length !== 1) || draft.Children !== null && draft.Children.length > 0)
            return NativeToolExecutionResult.Reject('single_plan_node_required', 'This domain has one complete root and no child planners.');
        requirements = resolveNativeAppPlanRequirements(tree, node, requirements);
        if (this.Bindings.Task(context).AgentType === NativeDesignPlanAgentTypes.ServicePortal) {
            try {
                const sections = draft.ServicePortalSections?.Normalize() ?? null;
                if (sections !== null) {
                    const baseline = await this.Bindings.Baselines.ResolveAsync(context, tree, node, cancellationToken);
                    if (baseline !== null) {
                        const viewIds = new Set();
                        const viewId = sections.UserViewId;
                        if (viewId !== null)
                            viewIds.add(viewId);
                        const formIds = new Set();
                        for (const form of readNativeServicePortalUserFormChanges(sections))
                            if (form?.FormId != null)
                                formIds.add(form.FormId);
                        const fieldDeletes = sections.UserFieldDeletes;
                        const expanded = await this.Bindings.PortalReader.ExpandAsync(context, tree, node, baseline, viewIds, formIds, fieldDeletes !== null && fieldDeletes.length > 0, cancellationToken);
                        tree = expanded.Tree;
                        node = expanded.Node;
                    }
                }
            }
            catch (error) {
                if (this.Is(error, 'InvalidDataException') || this.Is(error, 'JsonException') || this.Is(error, 'NotSupportedException'))
                    return this.Reject('service_portal_user_baseline_invalid', error);
                throw error;
            }
            const prepared = await this.Bindings.PortalCompletion.PrepareAsync(context, tree, node, draft, cancellationToken);
            if (prepared.Error !== null)
                return prepared.Error;
            draft = prepared.Draft;
        }
        const sourceIds = new Set(select(n(tree.Revision).Sources, source => n(source).Id));
        if (n(requirements).length === 0 || new Set(select(requirements, requirement => n(requirement).Id)).size !== requirements.length
            || any(requirements, requirement => !NativeDesignPlanValidator.HasValidRequirementSources(n(requirement), sourceIds)))
            return NativeToolExecutionResult.Reject('invalid_requirement_source', 'Use unique requirements and valid fixed source IDs. Only assumptions may have empty sourceRefs.');
        if (draft.ResourceRefs === null || nativeDesignPlanBlank(draft.Title) || nativeDesignPlanBlank(draft.Summary) || nativeDesignPlanBlank(draft.Markdown))
            return NativeToolExecutionResult.Reject('invalid_plan_draft', 'Complete content and resources are required.');
        if (domain === 'app-knowledge' || domain === 'app-custom-service' || domain === 'app-connection') {
            const kind = domain.slice(4), target = NativeAppExecutionPlan.Target(tree, node);
            const references = Array.from(where(draft.ResourceRefs, reference => n(reference).Kind === kind));
            if (target === null ? references.length !== 0 : target.Kind !== kind || references.length !== 1
                || !nativeDesignObjectRefEquals(references[0], target) || n(node.Contract).Baseline === null)
                return NativeToolExecutionResult.Reject('resource_target_mismatch', 'Resource references must match the fixed creation or update target and its baseline.');
        }
        let connectionSchemas = null;
        if (domain === 'app-connection' && n(node.Contract).DeleteConnection) {
            if (draft.ConnectionConfiguration !== null || draft.ComponentPermissions !== null || NativeAppExecutionPlan.Target(tree, node) === null || node.Contract.Baseline === null)
                return NativeToolExecutionResult.Reject('connection_deletion_invalid', 'Delete only the fixed existing connection; omit Config and permissions.');
        }
        else if (domain === 'app-connection') {
            if (draft.ConnectionConfiguration === null)
                return NativeToolExecutionResult.Reject('connection_configuration_required', 'Supply connectionConfiguration and resolve its required settings before completing the plan.');
            try {
                const baseline = await this.Bindings.Execution.BaselineAsync(context, tree, node, this.Bindings.ConnectionDefinitionClrType, cancellationToken);
                const assembled = await this.Bindings.ConnectionBuilder.BuildAsync(context, draft.ConnectionConfiguration, baseline, cancellationToken, this.Bindings.DesignPlanConnectionSelectionSchemas(context), true);
                if (!this.Bindings.ConnectionErrorsIsValid(this.Bindings.AssemblyErrors(assembled)))
                    return this.Bindings.ConnectionBuilder.Reject(this.Bindings.AssemblyErrors(assembled));
                connectionSchemas = this.Bindings.AssemblySchemaResources(assembled);
                const supplied = draft.ConnectionConfiguration.Config;
                if (supplied?.valueKind === 'Object' && connectionSchemas !== null) {
                    const type = n(this.Bindings.AssemblyDefinition(assembled)).Type;
                    const config = n(NativeJsonDomNode.parse(supplied.getRawText(), undefined, {}, this.Bindings.JsonHashContext)).asObject();
                    const schema = this.Bindings.ConnectionSchema.FromResources(type, connectionSchemas);
                    for (const path of this.Bindings.ConnectionVerification.CredentialPaths(schema, type))
                        if (NativeConnectionConfigurationBuilderCore.Get(config, path) !== null)
                            return NativeToolExecutionResult.Reject('connection_credentials_card_required', 'Omit credential values. They are collected during execution.');
                }
            }
            catch (error) {
                if (this.Is(error, 'ArgumentException') || this.Is(error, 'InvalidDataException') || this.Is(error, 'JsonException'))
                    return this.Reject('connection_configuration_invalid', error);
                throw error;
            }
        }
        else if (draft.ConnectionConfiguration !== null)
            return NativeToolExecutionResult.Reject('connection_configuration_invalid', 'Connection configuration belongs only to ConnectionPlanAgent.');
        const domainError = validateDomain(draft);
        if (domainError !== null)
            return domainError;
        const permissions = draft.ComponentPermissions;
        if (permissions !== null) {
            try {
                const permissionKind = node.Kind;
                const scope = this.Bindings.RequiredApplicationScope(context);
                const changes = NativeResourcePermissionChanges.FromData(permissions, this.Bindings.ComponentPermissionRules);
                changes.Validate(permissionKind, scope);
                changes.ValidateGroupDependencies(tree, node);
            }
            catch (error) {
                if (this.Is(error, 'ArgumentException'))
                    return this.Reject('component_permissions_invalid', error);
                throw error;
            }
        }
        const originalNode = { ...node };
        const Title = trimBuilderWhitespace(draft.Title), Summary = trimBuilderWhitespace(draft.Summary), Markdown = trimBuilderWhitespace(draft.Markdown);
        const Contract = { ...createContract(draft), DeleteConnection: n(node.Contract).DeleteConnection, ConnectionType: node.Contract.ConnectionType,
            ConnectionSchemaResources: connectionSchemas, SkipPublish: draft.SkipPublish, ComponentPermissions: draft.ComponentPermissions,
            TargetRef: node.Contract.TargetRef, Baseline: node.Contract.Baseline, ContractVersion: node.Contract.ContractVersion };
        const RequirementRefs = Array.from(select(requirements, requirement => n(requirement).Id)), Status = NativeDesignPlanNodeStatus.Finalized;
        const ProducerRunId = this.Bindings.Task(context).RunId, VersionNo = BigInt.asIntN(64, node.VersionNo + 1n);
        const hashValue = { Sources: n(tree.Revision).Sources, requirements, SnapshotId: this.Bindings.ResourceSnapshot(context).SnapshotId };
        const InputHash = this.Bindings.Validator.Hash(hashValue, nativeSingleNodeInputHashJsonType());
        node = { ...originalNode, Title, Summary, Markdown, Contract, RequirementRefs, Status, ProducerRunId, VersionNo, InputHash };
        node = { ...node, ContentHash: this.Bindings.Validator.ContentHash(node) };
        const revision = { ...n(tree.Revision), Requirements: node.ParentNodeId === null ? requirements : tree.Revision.Requirements };
        tree = new NativeDesignPlanTree(revision, Array.from(select(tree.Nodes, candidate => n(candidate).NodeId === node.NodeId ? node : candidate)));
        try {
            if (node.ParentNodeId === null)
                tree = this.Bindings.Validator.Freeze(tree);
            else
                this.Bindings.Validator.Validate(tree, false);
        }
        catch (error) {
            if (this.Is(error, 'InvalidDataException'))
                return this.Reject('invalid_complete_design_plan', error);
            throw error;
        }
        await this.SaveAsync(context, tree, cancellationToken);
        const reference = createNativePlanRef(node.RevisionId, node.NodeId, node.ContentHash);
        await this.Bindings.SetDefinitionAsync(context, new NativeJsonElement(serializeNativeJson(reference, nativePlanRefJsonType, nativeDesignPlanJsonPolicy), { maxDepth: nativeDesignPlanJsonPolicy.maxDepth }), cancellationToken);
        return NativeToolExecutionResult.CompleteAgent('Complete domain design plan finalized.', reference);
    }
    async ResolveAsync(context, reference, domain, cancellationToken) {
        const confirmation = await this.Bindings.AppExecution.ConfirmationAsync(context, cancellationToken, reference);
        if (reference === null || confirmation?.Status !== NativePlanConfirmationStatus.Approved
            || this.Bindings.Task(context).AgentType !== 'AppAgent' && !nativePlanRefEquals(confirmation.RootPlanRef, reference)
            || this.Bindings.DesignPlans(context) === null)
            invalid('Pass the approved rootPlanRef returned by submit_plan.');
        const tree = await this.Bindings.DesignPlans(context).GetAsync(this.Bindings.Task(context).TenantId, reference.RevisionId, cancellationToken)
            ?? invalid('The approved revision is unavailable.');
        const node = this.Bindings.Validator.Resolve(tree, reference);
        if (!this.Bindings.AppExecution.MatchesScope(context, tree, reference, confirmation) || node.Kind !== domain + '-plan'
            || this.Bindings.Task(context).AgentType !== 'AppAgent' && (n(tree.Nodes).length !== 1 || node.ParentNodeId !== null))
            invalid('The reference does not belong to this entry and domain.');
        if (confirmation.DesignRevisionId !== n(tree.Revision).RevisionId)
            invalid('The approved confirmation does not match the frozen design tree.');
        this.Bindings.AppExecution.ValidateReady(context, tree, node);
        return { Tree: tree, Node: node };
    }
    /** Actual Source DesignPlanTool.GetStore/SaveAsync body, through the one store. */
    async SaveAsync(context, tree, cancellationToken) {
        const store = this.Bindings.DesignPlans(context);
        if (store === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'The host has not enabled design plan persistence.');
        if (!await store.TrySaveAsync(tree, n(tree.Revision).VersionNo, cancellationToken))
            invalid('The plan changed concurrently. Retry with current state.');
    }
    ReadAgentBaseline(baseline) {
        return this.ReadTyped(baseline.Definition, this.Bindings.AgentDefinitionJsonType);
    }
    ReadTyped(element, type) {
        return deserializeNativeJson(element.getRawText(), type, nativeDesignPlanJsonPolicy);
    }
    ExecutionInstructions(tree, node) {
        return nativeSingleNodeExecutionInstructions(tree, node, this.Bindings.Validator.Bindings.Models, this.Bindings.AppExecution.Bindings.Core.Dictionary, this.Bindings.InstructionSerialization);
    }
    /** Original ValueTuple<int,string> distinct comparison, retaining null/string ordinal semantics without delimiter encoding. */
    UniqueApplicationCount(values) {
        const seen = new Map();
        let count = 0;
        for (const value of values) {
            const appId = n(value).AppId, listSetId = value.ListSetId;
            let ids = seen.get(appId);
            if (ids === undefined) {
                ids = new Set();
                seen.set(appId, ids);
            }
            if (!ids.has(listSetId)) {
                ids.add(listSetId);
                count++;
            }
        }
        return count;
    }
}
