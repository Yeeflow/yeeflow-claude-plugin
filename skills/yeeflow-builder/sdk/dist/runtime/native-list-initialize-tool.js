import { nativeChildAgentRequest } from '../contracts/native-child-agent.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeAppPlanCompletion, NativeDesignPlanExecutionFrame, NativeListInitializeContinuationState, NativeDataListFieldRulesValidationError, createNativeDataListDefinition, createNativeInitialDefaultLayoutView, requiredNativeInitialText, validateNativeInitialListType, createNativeInitialTitleFieldPlaceholder, parseNativeInitialListFields, describeNativeInitialFormulaFields, nativeListFieldContextFrameValue, validateNativeDataListInfo, validateNativeDataListFormReferences, nativeListInitializeInputSchemaJson, nativeListInitializeDescription, nativeListInitializeParameters, nativeListInitializeFormulaIntentJsonType, nativeListInitializeFormulaResumeJsonType, nativeListObject as n, concatNativeListSequence as concat, singleNativeListSequence as single, anyNativeListSequence as any, filterNativeListSequence as where, mapNativeListSequence as select } from '../core/index.js';
import { NativeListAgentContext, createNativeListFrame } from './native-list-context.js';
import { NativeListInitializeFields, NativeListInitializeContinuation } from './native-list-initialize.js';
import { NativeToolExecutionResult } from './native-tool-execution-result.js';
import { createNativeChildAgentSequence } from './native-child-agent-dispatcher.js';
import { createNativeContextFrame } from './native-context-scope.js';
import { NativeAIBuilderTool } from './native-builder-tool.js';
import { NativeAIToolExecutionPolicy } from './native-builder-tool-platform.js';
const blank = (value) => value === null || isBuilderWhitespace(value);
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original Handler.ExecuteAsync. The already migrated field algorithms and continuation remain the sole owners. */
export class NativeListInitializeHandlerRuntime {
    AgentContext;
    FactoryContext;
    DataLists;
    Validator;
    Primitives;
    Fields;
    constructor(AgentContext, idGenerator, catalog, FactoryContext, DataLists, Validator, Primitives) {
        this.AgentContext = AgentContext;
        this.FactoryContext = FactoryContext;
        this.DataLists = DataLists;
        this.Validator = Validator;
        this.Primitives = Primitives;
        this.Fields = new NativeListInitializeFields({ ResourceCatalog: catalog, IdGenerator: idGenerator, Primitives: Primitives.FieldRules,
            Numbers: Primitives.Numbers, HashContext: Primitives.HashContext, SerializeContextNodeToElement: node => Primitives.SerializeContextNodeToElement(node),
            ...(DataLists?.GetDataListMetadataAsync === undefined ? {} : { DataLists: { GetDataListMetadataAsync: DataLists.GetDataListMetadataAsync.bind(DataLists) } }),
            RunContext: FactoryContext.RunContext,
            ...(FactoryContext.DateContext === undefined ? {} : { DateContext: FactoryContext.DateContext }),
            ...(FactoryContext.UtcNow === undefined ? {} : { UtcNow: () => FactoryContext.UtcNow() }) });
    }
    async ExecuteAsync(title = null, titleFieldDisplayName = null, titleFieldPlaceholder = null, description = null, type = null, fields = null, defaultFormTitle = null, titleFieldRequired = null, cancellationToken) {
        const p = this.Primitives, agentContext = this.AgentContext, factory = this.FactoryContext;
        const context = n(agentContext).GetRequired(p.ContextType);
        if (p.EqualsOrdinalIgnoreCase(n(context.Requirements).Operation, 'update'))
            return NativeToolExecutionResult.Reject('list_initialize_forbidden_on_update', 'This is an existing-list update. Its authoritative definition is already supplied in Context; list_initialize is only for new lists.');
        if (n(context.State).ListDefinition !== null)
            return NativeToolExecutionResult.Reject('datalist_already_initialized', 'The current Data List is already initialized from trusted context. Do not call list_initialize again; configure the requested layout or metadata instead.');
        if (n(context.State).InitializeAttempted)
            return NativeToolExecutionResult.Reject('datalist_initialize_already_attempted', 'list_initialize is limited to one invocation per execution, including a rejected invocation. Do not retry it; continue only with the existing initialized definition or end this execution for a corrected retry.');
        const selected = p.LastOrDefault(n(context.Requirements.ContextScope).Frames, frame => n(frame).Kind === NativeDesignPlanExecutionFrame.Kind);
        const frame = selected === null ? null : p.GetFrameData(selected, p.ExecutionFrameType);
        if (frame !== null) {
            try {
                const tree = factory.DesignPlans === null ? invalid('The approved Data List plan store is unavailable.')
                    : await n(factory.DesignPlans).GetAsync(n(factory.Task).TenantId, n(frame.PlanRef).RevisionId, cancellationToken) ?? invalid('The approved Data List plan is unavailable.');
                if (n(tree.Revision).ChatId !== n(factory.Task).ChatId)
                    invalid('The approved Data List plan scope differs.');
                const root = this.Validator.Resolve(tree, frame.PlanRef);
                if (root.Kind !== 'datalist-plan' || root.ParentNodeId !== null && !NativeAppPlanCompletion.IsAppChild(tree, root))
                    invalid('A Data List root plan is required.');
            }
            catch (error) {
                if (error instanceof NativeChildRuntimeError && error.exceptionType === 'InvalidDataException' || p.ExceptionIs(error, 'InvalidDataException'))
                    return NativeToolExecutionResult.Reject('approved_default_form_invalid', error instanceof NativeChildRuntimeError ? error.nativeMessage : p.ExceptionMessage(error));
                throw error;
            }
        }
        await agentContext.UpdateStateAsync(p.ContextType, current => p.WithRecord(current.State, () => ({ InitializeAttempted: true })), cancellationToken);
        const requirements = context.Requirements;
        const resolvedTitle = requiredNativeInitialText(title ?? requirements.Title, 'title'), resolvedDefaultFormTitle = defaultFormTitle === null
            ? resolvedTitle : requiredNativeInitialText(defaultFormTitle, 'defaultFormTitle');
        const resolvedTitleFieldDisplayName = blank(titleFieldDisplayName) ? 'Title' : requiredNativeInitialText(titleFieldDisplayName, 'titleFieldDisplayName');
        let resolvedTitleFieldPlaceholder = blank(titleFieldPlaceholder) ? null : requiredNativeInitialText(titleFieldPlaceholder, 'titleFieldPlaceholder');
        if (resolvedTitleFieldPlaceholder === null && resolvedTitleFieldDisplayName !== 'Title')
            resolvedTitleFieldPlaceholder = createNativeInitialTitleFieldPlaceholder(resolvedTitleFieldDisplayName);
        const resolvedDescription = description ?? requirements.Description ?? '';
        if (requirements.Type !== null && type !== null && requirements.Type !== type)
            return NativeToolExecutionResult.Reject('datalist_type_mismatch', 'List type must match the trusted planning domain.');
        const resolvedType = requirements.Type ?? type ?? 1;
        validateNativeInitialListType(resolvedType);
        if (resolvedType !== 1 && resolvedType !== 16 && titleFieldRequired !== null)
            return NativeToolExecutionResult.Reject('title_field_required_unsupported', 'titleFieldRequired applies only to Data Lists and Document Libraries (Types 1 and 16).');
        if (this.DataLists !== null && await this.DataLists.CheckDataListTitleAsync(resolvedTitle, cancellationToken))
            return NativeToolExecutionResult.Reject('datalist_title_already_exists', `Data List title '${resolvedTitle}' already exists.`, { title: resolvedTitle });
        const generatedListId = this.Fields.NextId(), defaultFormId = this.Fields.NextId(), initialFields = parseNativeInitialListFields(fields);
        if (any(initialFields, field => n(field).Type === 'lookup' && (() => { const rules = field.Configuration.tryGetProperty('rules'); return rules !== undefined && rules.tryGetProperty('listfilter') !== undefined; })()))
            throw new NativeChildRuntimeError('ArgumentException', "fields[].rules.listfilter is not supported by list_initialize; initialize the list, then configure the lookup filter through data_filter_configure. (Parameter 'fields')", null, 'fields');
        const defaultFields = await this.Fields.CreateDefaultFieldsAsync(resolvedType, resolvedType === 16 && blank(titleFieldDisplayName) ? null : resolvedTitleFieldDisplayName, resolvedTitleFieldPlaceholder, titleFieldRequired, cancellationToken);
        let businessFields;
        try {
            businessFields = await this.Fields.CreateInitialFieldsAsync(initialFields, defaultFields, cancellationToken);
        }
        catch (error) {
            if (!(error instanceof NativeDataListFieldRulesValidationError) && !p.ExceptionIs(error, 'DataListFieldRulesValidationException'))
                throw error;
            const initialized = this.Definition(generatedListId, resolvedTitle, resolvedDescription, resolvedType, defaultFormId, defaultFields);
            await agentContext.UpdateStateAsync(p.ContextType, current => p.WithRecord(current.State, () => ({ ListDefinition: initialized,
                PendingForms: (() => { const pending = p.CopyPendingFormsOrdinal(n(current.State).PendingForms); p.SetPendingForm(pending, defaultFormId, resolvedDefaultFormTitle); return pending; })(),
            })), cancellationToken);
            return NativeToolExecutionResult.Reject('datalist_field_rules_invalid', error instanceof NativeChildRuntimeError ? error.nativeMessage : p.ExceptionMessage(error), { initialized: true, defaultFormId, repairTool: 'list_field_configure',
                retryInstruction: 'The List is initialized. Correct the reported field contract and call list_field_configure with the complete intended business-field batch; do not call list_initialize again.',
                fieldError: error instanceof NativeDataListFieldRulesValidationError ? error.ToDetails() : p.FieldRuleDetails(error) });
        }
        const allFields = [...concat(defaultFields, businessFields)];
        const definition = this.Definition(generatedListId, resolvedTitle, resolvedDescription, resolvedType, defaultFormId, allFields);
        validateNativeDataListInfo(definition.ListInfo);
        validateNativeDataListFormReferences(definition.ListInfo, definition.Forms);
        await agentContext.UpdateStateAsync(p.ContextType, current => p.WithRecord(current.State, () => ({ ListDefinition: definition,
            PendingForms: (() => { const pending = p.CopyPendingFormsOrdinal(n(current.State).PendingForms); p.SetPendingForm(pending, defaultFormId, resolvedDefaultFormTitle); return pending; })(),
        })), cancellationToken);
        const formulaFields = [...select(where(initialFields, field => n(field).FormulaTask !== null), field => ({
                Field: single(businessFields, item => n(item).DisplayName === field.DisplayName), FormulaTask: field.FormulaTask,
                RulePath: field.Type === 'calculated-column' ? 'calculated' : field.FormulaRulePath,
            }))];
        const formulaRequests = formulaFields.map(field => nativeChildAgentRequest({ AgentType: 'WorkflowFormulaAgent',
            DisplayTitle: `Configure ${field.Field.DisplayName ?? ''} formula`, TargetObjectKey: field.Field.FieldId,
            ResumeData: { value: { fieldId: field.Field.FieldId, rulePath: field.RulePath }, type: nativeListInitializeFormulaResumeJsonType },
            UserMessage: `Configure the expression-editor formula for Data List field '${field.Field.DisplayName ?? ''}'. ` + field.FormulaTask
                + ' Use the inherited Data List field Context as the authoritative source for every list-field reference. '
                + 'The available fields are: ' + describeNativeInitialFormulaFields(definition.Fields)
                + ". For a list-field expression, preserve the matched field's exact FieldName as prop, InternalName as id, Type as valueType, and 'List Fields:' plus DisplayName as name. "
                + 'Do not request FieldID or substitute an InternalName for FieldName. '
                + ' For an autonumber field, configure only the requested dynamic prefix or suffix. '
                + "Never generate a sequence, record counter, or incrementing number: use the field's native "
                + 'Rules.startNum and Rules.minDigits for numbering. Return one non-empty formula token array.',
            AdditionalContextFrames: [createNativeListFrame(definition), createNativeContextFrame('datalist.field', field.Field.FieldId, nativeListFieldContextFrameValue({ Intent: p.SerializeDefaultToElement({ fieldId: field.Field.FieldId }, nativeListInitializeFormulaIntentJsonType), TargetField: field.Field }))],
        }));
        if (formulaRequests.length === 0)
            return NativeToolExecutionResult.Ok({ initialized: true, fieldCount: allFields.length, defaultFormId, defaultFormTitle: resolvedDefaultFormTitle, defaultFormPending: true });
        const childSequence = await createNativeChildAgentSequence(factory, formulaRequests, cancellationToken);
        return NativeToolExecutionResult.WaitForChildAgents(childSequence, new NativeListInitializeContinuationState(), p.ContinuationSerializer);
    }
    /** One ordered construction body for the two identical Source initialization records; all DTO defaults remain complete. */
    Definition(id, title, description, type, formId, fields) {
        return createNativeDataListDefinition({ AdditionalProperties: new Map(), IsBreakInherit: null, ListId: id, Title: title, Description: description, Status: 1,
            Flags: 1, Type: type, LayoutView: createNativeInitialDefaultLayoutView(formId), IsVerRecord: false, HasComment: false, IsItemPerm: true }, { Fields: fields, Forms: [], Layouts: [] });
    }
}
/** Complete original tool metadata, non-idempotent policy and actual handler/continuation construction. */
export class NativeListInitializeTool extends NativeAIBuilderTool {
    Bindings;
    static ToolName = 'list_initialize';
    policy;
    constructor(Bindings) {
        super(Bindings.Platform);
        this.Bindings = Bindings;
        this.policy = this.Platform.MaterializeExecutionPolicy(new NativeAIToolExecutionPolicy(false, false, true));
    }
    get Name() { return NativeListInitializeTool.ToolName; }
    get EventDisplayName() { return 'Initialize Data List'; }
    get Description() { return nativeListInitializeDescription; }
    get AgentContextType() { return this.Bindings.GetContextType(); }
    get Policy() { return this.policy; }
    get InputSchemaJson() { return nativeListInitializeInputSchemaJson; }
    CreateEventDescription(_call) { return null; }
    CreateHandler(value) {
        const context = this.Bindings.FactoryContext(value);
        const handler = new NativeListInitializeHandlerRuntime(context.AgentContext, context.IdGenerator, context.ResourceCatalog, context, n(context.HostServices).DataLists, this.Bindings.Validator, this.Bindings.Primitives);
        return this.Bindings.BindHandler((...args) => handler.ExecuteAsync(...args), nativeListInitializeParameters);
    }
    CreateContinuationHandler(value) {
        const context = this.Bindings.FactoryContext(value), p = this.Bindings.Primitives;
        return this.Bindings.MaterializeContinuation(new NativeListInitializeContinuation({ AgentContext: context.AgentContext, ContextType: p.ContextType,
            HashContext: p.HashContext, SerializeContextNodeToElement: node => p.SerializeContextNodeToElement(node) }, {
            GetChildResults: resume => resume.ChildResults, IsSuccessful: child => child.IsSuccessful, GetArtifact: child => child.Artifact,
            GetErrorMessage: child => child.ErrorMessage, GetErrorCode: child => child.ErrorCode, GetTask: child => child.Task, GetResumeDataElement: child => child.ResumeData,
        }));
    }
}
