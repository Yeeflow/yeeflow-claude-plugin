import { parseMcpBody } from '../adapters/index.js';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { assertJson, canonicalJson, deepFreeze, exact, object, requireValue, objectPlanId, text } from '../contracts/values.js';
import { completeNewFormRequiredFlags, planDefinitionEvidence, plannedDefinition, readDefinitionChecks } from './plan-definition-checks.js';
import { readJsonPointer } from '../contracts/json-pointer.js';
import { assertCliRelease, cliObjectPlanPublication, verifyCliPreparationResources } from './cli-release.js';
import { ScheduledWorkflowPublicationStore } from './workflow-publication-store.js';
import { LocalStepStore } from './local-step-store.js';
import { contentHash } from './protocol.js';
import { checkDefinition, checkIdentity, confirmedSubmission, currentAttempt, same } from './step-record.js';
import { basicListPlanHash, basicListRootStep, ListCoordinator } from './list-coordinator.js';
import { listCreatePreflight } from './list-create-preflight.js';
import { listCreateContinuation, listFieldLookupReads, standardListRootSnapshots } from './list-create-continuation.js';
import { createPrivateFile, errorCode, privateDirectory, readPrivate } from './step-file.js';
export const OBJECT_PLAN_COMMAND_INPUTS = {
    'plan create': ['design'], 'plan show': ['planId', 'planHash'], 'plan approve': ['planId', 'planHash', 'decision'],
    'plan start': ['planId', 'planHash'], 'plan next': ['planId', 'planHash'],
    'plan prepare': ['planId', 'planHash', 'revision', 'attempt'],
    'plan prepare-list-next': ['planId', 'planHash', 'revision', 'listChildReads'],
};
/** Route a requested Public Form edit through the existing durable approval and handoff. */
export async function editPublicForm(input, invoke) {
    const { identity, directory, snapshots, publicFormTarget, publicFormReads, publicFormUpdateInput, review } = input;
    const summary = nonblank(input.editSummary, 'editSummary');
    requireValue(review === undefined || typeof review === 'boolean', 'InvalidPublicFormReview', 'review');
    requireValue(object(publicFormReads, 'publicFormReads').existing, 'PublicFormBaselineUnavailable', 'publicFormReads.existing');
    requireValue(Array.isArray(snapshots) && snapshots.length === 1, 'SnapshotBindingMismatch', 'snapshots');
    const update = exact(publicFormUpdateInput, ['definition', 'changedPaths'], ['fieldSource'], 'publicFormUpdateInput');
    requireValue(Array.isArray(update.changedPaths) && update.changedPaths.length > 0, 'InvalidPublicFormChangedPaths', 'changedPaths');
    const paths = update.changedPaths.map(path => text(path, 'changedPaths'));
    const definition = object(update.definition, 'definition');
    const textPaths = ['/Name', '/Desc', '/Resource/attrs/pageInfo'];
    const direct = review !== true && update.fieldSource === undefined
        && paths.every(path => textPaths.includes(path) && typeof readJsonPointer(definition, path) === 'string');
    const stepKey = 'update-public-form';
    const title = direct ? 'Update the existing Public Form' : 'Review changes to the existing Public Form';
    const draft = await invoke('plan create', { design: {
            object: 'Public form', operation: 'update', title,
            markdown: ['# ' + title, '', summary, '', 'Requested definition paths', '',
                ...paths.map(path => '- ' + JSON.stringify(path))].join('\n'),
            requirements: [{ sourceText: summary, design: summary, inputPaths: ['/publicFormUpdateInput/changedPaths', ...paths.filter(path => readJsonPointer(definition, path) !== undefined)
                            .map(path => '/publicFormUpdateInput/definition' + path)] }],
            execution: { actionId: 'PublicForm/Save', command: 'public-form prepare-update',
                input: { identity, ...(directory === undefined ? {} : { directory }), snapshots, stepKey, publicFormOperation: 'update',
                    publicFormReads, publicFormUpdateInput },
                initialize: { stepKey, objectKind: 'PublicForm', operation: 'Update', target: publicFormTarget, dependencyStepKeys: [] } },
        } });
    const planHash = draft.planHash;
    if (!direct)
        return invoke('plan next', { planHash });
    if (draft.status === 'Draft')
        await invoke('plan approve', { planHash, decision: 'direct' });
    let progress = await invoke('plan start', { planHash });
    const next = progress.next;
    if (next?.command === 'plan prepare') {
        await invoke(next.command, next.input);
        progress = await invoke('plan next', { planHash });
    }
    return progress;
}
export function cliRunDirectory(projectRoot, directory) {
    return resolve(directory ?? join(projectRoot, '.ai-builder/shared-builder/local'));
}
function nonblank(value, path) {
    const result = text(value, path);
    requireValue(result.trim(), 'IncompleteObjectPlan', path);
    return result;
}
function inputValue(input, pointer) {
    const path = text(pointer, 'inputPath');
    const value = readJsonPointer(input, path);
    requireValue(value !== undefined, 'UnmappedObjectPlanRequirement', path);
    return value;
}
async function preparationFor(design, operation, actions, release, commandInputs, projectRoot) {
    if (design.execution === undefined)
        return;
    const execution = exact(design.execution, ['actionId', 'command', 'input'], ['initialize'], 'execution');
    const command = text(execution.command, 'execution.command');
    const action = actions?.find(item => item.id === execution.actionId && item.path.prepare.includes(command));
    requireValue(action && commandInputs[command] && release.hostActions?.some(item => item.id === action.id
        && item.toolName === action.toolName && item.path.prepare.includes(command)), 'ObjectPlanExecutionUnavailable', 'execution.command');
    const input = { ...exact(execution.input, ['identity'], [...commandInputs[command].filter(key => !['identity', 'revision', 'attempt'].includes(key)), 'directory'], 'execution.input') };
    assertCliRelease(release, command, input);
    let identity = input.identity;
    if (execution.initialize !== undefined && identity && identity.planHash === undefined) {
        // A normal run already has an identity. List routes additionally bind their concrete List plan.
        identity = { ...identity, planHash: input.listPlan ? basicListPlanHash(input.listPlan) : identity.runId };
        input.identity = identity;
    }
    checkIdentity(identity);
    const directory = cliRunDirectory(projectRoot, input.directory === undefined ? undefined : text(input.directory, 'directory'));
    const location = relative(join(projectRoot, '.ai-builder'), directory);
    requireValue(location && location !== '..' && !location.startsWith('..' + sep) && !isAbsolute(location), 'StorePathEscape', 'directory');
    let definitions;
    const initialize = execution.initialize !== undefined;
    if (initialize) {
        const step = (command === 'list prepare-create' && execution.initialize === 'standard-list'
            ? basicListRootStep(input.listPlan) : execution.initialize);
        checkDefinition(step);
        requireValue(step.dependencyStepKeys.length === 0 && !step.identitySource, 'ObjectPlanInitialStepRequired', 'execution.initialize');
        definitions = [step];
    }
    else {
        const store = await LocalStepStore.open({ directory, publication: release });
        const run = await store.loadRun(identity.runId).catch(error => {
            if (errorCode(error) !== 'ENOENT')
                throw error;
        });
        requireValue(run && same(run.identity, identity) && !run.cancelled, 'ObjectPlanRunMismatch', 'identity');
        definitions = run.steps.map(item => item.definition);
    }
    const stepKey = command === 'list prepare-create' ? 'create-list' : text(input.stepKey, 'stepKey');
    if (command === 'business-component prepare-definition') {
        const scope = exact(input.scope, ['applicationId', 'appId', 'listSetId'], [], 'execution.input.scope');
        const kind = text(input.componentType, 'execution.input.componentType');
        requireValue(action.id === kind + '/SaveScopedDefinition' && input.operation === (operation === 'create' ? 'Create' : 'Update'), 'ObjectPlanOperationMismatch', stepKey);
        const anchor = definitions.find(item => 'applicationId' in item.target && item.target.applicationId === scope.applicationId);
        requireValue(anchor, 'BusinessComponentRunMismatch', 'scope/applicationId');
        return { actionId: action.id, command, input: { ...input, directory },
            step: anchor, identity, toolName: action.toolName, ...(initialize ? { initialize } : {}) };
    }
    const step = definitions.find(item => item.stepKey === stepKey);
    requireValue(step && step.operation.toLowerCase() === operation, 'ObjectPlanOperationMismatch', stepKey);
    if (command === 'workflow mcp-prepare-draft-edit') {
        const edit = object(input.workflowDraftEdit, 'workflowDraftEdit');
        const scheduled = action.id === 'ScheduledWorkflow/SaveDefinition';
        requireValue(step.objectKind === 'Workflow' && 'workflowType' in step.target && step.target.workflowType === (scheduled ? 3 : 2)
            && edit.kind === (scheduled ? 'ScheduledDefinition' : 'Approval') && same(edit.target, step.target), 'ObjectPlanOperationMismatch', stepKey);
    }
    if (command === 'list write prepare' && operation === 'update') {
        const preparation = object(input.preparation, 'preparation');
        const child = object(preparation.input, 'input');
        const library = String(design.object).startsWith('Document Library');
        requireValue(same(child.target, step.target) && step.target.listType === (library ? 16 : 1)
            && child.kind === (step.objectKind === 'BasicList' ? 'List' : step.objectKind), 'ObjectPlanOperationMismatch', stepKey);
    }
    if (design.object === 'Document Library view' && operation === 'create') {
        requireValue(step.objectKind === 'View' && step.target.listType === 16, 'ObjectPlanOperationMismatch', stepKey);
    }
    if (command === 'public-form prepare' || command === 'public-form prepare-update') {
        requireValue(step.objectKind === 'PublicForm' && input.publicFormOperation === operation, 'ObjectPlanOperationMismatch', 'publicFormOperation');
    }
    if (command === 'document prepare') {
        const kind = step.objectKind === 'DocumentLibrary' ? '' : '/' + step.objectKind;
        requireValue(action.id === `DocumentLibrary${kind}/${step.operation}`, 'ObjectPlanOperationMismatch', 'execution.actionId');
    }
    if (command === 'list prepare-child') {
        const kind = { 'Fields/Create': 'Fields', 'Form/Create': 'Form', 'Form/Update': 'Form', 'FormDisplay/Update': 'FormDisplay',
            'View/Update': 'View', 'Notification/Save': 'Notification' }[action.id];
        requireValue(kind === step.objectKind, 'ObjectPlanOperationMismatch', 'execution.actionId');
    }
    if (command === 'list write prepare' && step.objectKind === 'Notification') {
        const preparation = object(input.preparation, 'preparation');
        if (step.operation === 'Delete') {
            requireValue(action.id === 'Notification/Delete' && preparation.kind === 'NotificationDelete', 'ObjectPlanOperationMismatch', 'execution.actionId');
        }
        else {
            const child = object(preparation.input, 'preparation.input');
            const patch = object(child.patch, 'preparation.input.patch');
            const expected = Object.hasOwn(patch, 'Status') ? 'Notification/SetStatus' : 'Notification/UpdateDisabled';
            requireValue(action.id === expected && preparation.kind === 'ChildDraft' && child.kind === 'Notification', 'ObjectPlanOperationMismatch', 'execution.actionId');
        }
    }
    let standardList;
    if (command === 'list prepare-create' && input.listDefaultTitles !== undefined) {
        const titles = exact(input.listDefaultTitles, ['form', 'view'], [], 'listDefaultTitles');
        const formTitle = nonblank(titles.form, 'listDefaultTitles.form'), viewTitle = nonblank(titles.view, 'listDefaultTitles.view');
        const plan = input.listPlan;
        requireValue(release.commands.includes('plan prepare-list-next') && !plan.notificationId && basicListPlanHash(plan) === identity.planHash, 'StandardListCreationOutsideScope', 'listPlan');
        const reads = exact(input.listCreateReads, ['contract', 'components', 'preflight'], [], 'listCreateReads');
        const preflight = exact(reads.preflight, ['defaults', 'contracts'], [], 'preflight');
        requireValue(preflight.defaults === 'create', 'StandardListCreationOutsideScope', 'listCreateReads.preflight.defaults');
        const steps = [
            { stepKey: 'create-list', actionId: 'BasicList/Create' },
            ...(plan.fields.length ? [{ stepKey: 'fields', actionId: 'Fields/Create' }] : []),
            { stepKey: 'default-form', actionId: 'Form/Create' },
            { stepKey: 'default-view', actionId: 'View/Create' },
            { stepKey: 'display', actionId: 'FormDisplay/Update' },
        ];
        for (const { actionId } of steps) {
            requireValue(release.hostActions?.some(entry => entry.id === actionId), 'ObjectPlanExecutionUnavailable', actionId);
        }
        const checked = listCreatePreflight(plan, preflight.defaults, preflight.contracts);
        requireValue(checked.status === 'Ready', checked.status === 'Failed' ? checked.error.code : 'ListCreatePreflightRequired', checked.status === 'Failed' ? checked.error.operations.map(operation => operation.id).join(', ') : 'listCreateReads.preflight');
        const lookupSources = listFieldLookupReads(plan).map(call => call.arguments);
        standardList = { steps, fields: plan.fields, ...(lookupSources.length ? { lookupSources } : {}), form: { title: formTitle, fields: checked.defaultFields.form },
            view: { title: viewTitle, columns: checked.defaultFields.view }, displayModes: ['add', 'edit', 'view'] };
    }
    if (initialize && command === 'list prepare-create') {
        const listPlan = input.listPlan;
        requireValue(basicListPlanHash(listPlan) === identity.planHash && same(step, basicListRootStep(listPlan)), 'ListPlanBindingMismatch', 'execution.initialize');
        requireValue(execution.initialize !== 'standard-list' || standardList, 'StandardListCreationOutsideScope', 'execution.initialize');
    }
    return { actionId: action.id, command, ...(standardList ? { standardList } : {}), input: { ...input, directory }, step, identity, toolName: action.toolName, ...(initialize ? { initialize } : {}) };
}
function completeFormDraft(execution) {
    if (execution.step.objectKind !== 'Form')
        return;
    const input = execution.input;
    const child = execution.command === 'list prepare-child';
    const owner = child ? input.listChildInput : input;
    const key = child ? (execution.step.operation === 'Create' ? 'formCreate' : 'form')
        : execution.command === 'form prepare-existing-fields' ? 'existingFieldsFormInput'
            : execution.step.operation === 'Create' ? 'formInput' : 'formUpdateInput';
    const draft = owner?.[key];
    if (!draft?.definition)
        return;
    return { definition: draft.definition, replace(definition) {
            const changed = { ...draft, definition };
            if (child)
                input.listChildInput = { ...owner, [key]: changed };
            else
                input[key] = changed;
        } };
}
async function buildPlan(raw, release, commandInputs, projectRoot) {
    const publication = cliObjectPlanPublication(release);
    const design = exact(raw, ['object', 'operation', 'title', 'markdown', 'requirements'], ['unresolved', 'deferred', 'execution', 'skipPublish'], 'design');
    const objectName = text(design.object, 'design.object'), operation = text(design.operation, 'design.operation');
    const route = publication.routes.routes.find(item => item.object === objectName);
    requireValue(route && (operation === 'create' || operation === 'update' || operation === 'delete' && objectName === 'List notification')
        && Object.hasOwn(route.operations, operation), 'ObjectPlanRouteUnavailable', 'design');
    const execution = await preparationFor(design, operation, route.operations[operation].hostActions, release, commandInputs, projectRoot);
    const unresolved = design.unresolved ?? [];
    requireValue(Array.isArray(unresolved), 'InvalidObjectPlan', 'unresolved');
    requireValue(Array.isArray(design.requirements) && design.requirements.length > 0, 'IncompleteObjectPlan', 'requirements');
    const requirements = design.requirements.map((entry) => {
        // Older callers may still send requestAssertions; final requests are not compared with plan values.
        const requirement = exact(entry, ['sourceText', 'design'], ['inputPaths', 'requestAssertions', 'definitionChecks'], 'requirement');
        const paths = requirement.inputPaths ?? [];
        requireValue(Array.isArray(paths), 'UnmappedObjectPlanRequirement', 'requirement');
        requireValue(execution || paths.length === 0, 'ObjectPlanExecutionUnavailable', 'requirement');
        return { sourceText: nonblank(requirement.sourceText, 'sourceText'), design: nonblank(requirement.design, 'requirement.design'),
            ...(requirement.definitionChecks === undefined ? {} : { definitionChecks: readDefinitionChecks(requirement.definitionChecks) }), paths };
    });
    if (execution && operation === 'create' && requirements.some(requirement => requirement.definitionChecks?.length)) {
        const form = completeFormDraft(execution);
        if (form) {
            const definition = completeNewFormRequiredFlags(form.definition, requirements, execution.step.stepKey);
            if (definition !== form.definition)
                form.replace(definition);
        }
    }
    const mappedRequirements = requirements.map(({ paths, ...requirement }) => ({ ...requirement,
        inputs: paths.map(path => ({ path: text(path, 'inputPath'), value: inputValue(execution.input, path) })) }));
    const blockers = unresolved.map(item => nonblank(item, 'unresolved'));
    const deferred = design.deferred ?? [];
    requireValue(Array.isArray(deferred), 'InvalidObjectPlan', 'deferred');
    const deferredItems = deferred.map(item => nonblank(item, 'deferred'));
    const sections = [nonblank(design.markdown, 'markdown')];
    if (execution?.command === 'list prepare-create') {
        const view = execution.standardList?.view;
        sections.push('## Required list components', 'Completion requires the list, planned fields, default form, default view and form display bindings.', view ? `Default view: ${view.title} (${view.columns.join(', ')})`
            : 'Plan the child actions separately and confirm the default view before reporting completion.');
    }
    const listCreate = objectName === 'List Workflow' && operation === 'create';
    const listEdit = objectName === 'List Workflow' && operation === 'update'
        && execution?.input.bundleStorePreparation?.kind === 'DefinitionEdit';
    const scheduleEdit = execution?.actionId === 'ScheduledWorkflow/SaveDefinition';
    if (scheduleEdit) {
        for (const requirement of requirements)
            requireValue(requirement.definitionChecks?.length &&
                requirement.definitionChecks.every(check => !('issue' in check) && !check.binding
                    && (!check.stepKey || check.stepKey === execution.step.stepKey)
                    && /^\/(Name|Description|Settings|definitionJson)(\/|$)/.test(check.path)), 'ScheduledDefinitionChecksRequired', 'requirements.definitionChecks');
    }
    if (execution && (listCreate || listEdit)) {
        for (const requirement of requirements) {
            requireValue(requirement.definitionChecks?.length && requirement.definitionChecks.every(check => !('issue' in check) && !check.binding && (!check.stepKey || check.stepKey === execution.step.stepKey)
                && /^\/(Workflow\/definitionJson|Triggers|Mapping|Workflow\/(Name|Description))(\/|$)/.test(check.path)), 'ListWorkflowDefinitionChecksRequired', 'requirements.definitionChecks');
        }
    }
    const scheduleRead = scheduleEdit ? object(object(execution.input.workflowDraftReads, 'workflowDraftReads').baselineRead, 'baselineRead') : undefined;
    const publishedSchedule = scheduleRead && object(parseMcpBody(scheduleRead), 'response').Data;
    const revisePublished = scheduleEdit ? object(publishedSchedule, 'Data').DeployedDefID !== '0' : listEdit && readJsonPointer(execution.input, '/bundleStorePreparation/baseline/Workflow/DeployedDefID') !== '0';
    requireValue(design.skipPublish === undefined || (listCreate || listEdit || scheduleEdit) && typeof design.skipPublish === 'boolean', 'InvalidObjectPlanPublication', 'design.skipPublish');
    const publishAfterCreate = (listCreate || revisePublished || (listEdit || scheduleEdit) && design.skipPublish === false) && design.skipPublish !== true
        && route.operations.publish?.hostActions?.some(action => action.id === (scheduleEdit ? 'ScheduledWorkflow/Publish' : 'WorkflowBundle/Publish')) === true;
    if (scheduleEdit)
        sections.push('## Publication', publishAfterCreate ? 'Verify the saved draft and publish this scheduled workflow. Activation remains separate.' : 'Save as a draft only.');
    else if (publishAfterCreate)
        sections.push('## Publication', 'After the save is confirmed, publish this list workflow and verify its publication receipt.');
    else if (listCreate || listEdit)
        sections.push('## Publication', design.skipPublish || listEdit && !revisePublished ? 'Save as a draft only.' : 'This release has no list workflow publication action.');
    if (objectName === 'Dashboard' && operation === 'create' && execution) {
        const page = readJsonPointer(execution.input, '/dashboardSaveInput/intent/create/page/children');
        const loose = Array.isArray(page) && page.some(node => node && typeof node === 'object' && !Array.isArray(node)
            && ['summary', 'bar-chart', 'pie-chart', 'dashboard-chart', 'collection', 'data-list'].includes(String(node.type)));
        if (loose)
            sections.push('## Dashboard layout review', 'The draft places business controls directly at the page root. Compare their visible titles and grouping with the approved design. The local builder dashboard-layout command assembles the standard Builder templates.');
    }
    if (blockers.length)
        sections.push('## Unresolved prerequisites', blockers.join('\n'));
    if (deferredItems.length)
        sections.push('## Deferred requirements', deferredItems.join('\n'));
    return { formatVersion: '1.0', manifestHash: publication.manifestHash, environment: release.environment,
        object: objectName, operation, planner: route.operations[operation].profiles?.planner ?? route.planner, title: nonblank(design.title, 'title'), markdown: sections.join('\n\n'),
        requirements: mappedRequirements, unresolved: blockers, ...(publishAfterCreate ? { publishAfterCreate } : {}), ...(deferredItems.length ? { deferred: deferredItems } : {}), ...(execution ? { execution } : {}) };
}
async function readRecord(path) {
    try {
        return await readPrivate(path);
    }
    catch (error) {
        if (errorCode(error) !== 'ENOENT')
            throw error;
    }
}
async function publishRecord(path, value, conflict) {
    try {
        await createPrivateFile(path, value);
    }
    catch (error) {
        if (errorCode(error) !== 'EEXIST')
            throw error;
        requireValue(await readRecord(path) === value, conflict, 'planHash');
    }
}
async function saveObjectPlan(directory, plan) {
    const scope = (plan.execution?.identity.runId ?? plan.object).toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 64);
    const bytes = canonicalJson(plan);
    for (let revision = 1;; revision++) {
        const id = 'plan-' + scope + '-' + revision;
        const path = join(directory, id + '.json');
        const existing = await readRecord(path);
        if (existing === bytes)
            return id;
        if (existing !== undefined)
            continue;
        try {
            await createPrivateFile(path, bytes);
            return id;
        }
        catch (error) {
            if (errorCode(error) !== 'EEXIST')
                throw error;
            if (await readRecord(path) === bytes)
                return id;
        }
    }
}
export async function executeObjectPlanCommand(command, raw, projectRoot, release, commandInputs, prepare, signal) {
    requireValue(release && cliObjectPlanPublication(release), 'ObjectPlanPublicationRequired', 'release');
    signal?.throwIfAborted();
    assertJson(raw);
    const keys = OBJECT_PLAN_COMMAND_INPUTS[command];
    const optional = keys.filter(key => key === 'attempt' || key === 'planHash' || key === 'planId');
    const input = deepFreeze(structuredClone(exact(raw, keys.filter(key => !optional.includes(key)), optional, 'input')));
    const directory = await privateDirectory(join(projectRoot, '.ai-builder/shared-builder/plans'));
    requireValue(input.planHash === undefined || input.planId === undefined || input.planHash === input.planId, 'ObjectPlanIdMismatch', 'planId');
    const draft = command === 'plan create' ? await buildPlan(input.design, release, commandInputs, projectRoot) : undefined;
    const planHash = draft
        ? await saveObjectPlan(directory, draft)
        : objectPlanId(input.planId ?? input.planHash);
    const legacy = !planHash.startsWith('plan-');
    const path = join(directory, planHash + '.json'), approvalPath = join(directory, planHash + '.approval.json');
    const bytes = await readRecord(path);
    requireValue(bytes, 'ObjectPlanNotFound', 'planHash');
    if (!legacy) {
        // Bind the review to the exact execution input, including properties absent from the Markdown.
        const snapshotPath = join(directory, planHash + '.review.json');
        if (draft)
            await publishRecord(snapshotPath, canonicalJson(draft), 'ObjectPlanIntegrityMismatch');
        requireValue(await readRecord(snapshotPath) === bytes, 'ObjectPlanIntegrityMismatch', 'planId');
    }
    const plan = JSON.parse(bytes);
    const markdownPath = legacy ? join(directory, planHash + '.md') : join(await privateDirectory(join(directory, planHash)), 'plan.md');
    if (legacy)
        requireValue(planHash === contentHash(plan), 'ObjectPlanIntegrityMismatch', 'planHash');
    // Keep the shared review document consistent with its stored draft.
    // Recreate a missing projection for existing plans, but reject edited content.
    await publishRecord(markdownPath, plan.markdown, 'ObjectPlanMarkdownMismatch');
    const show = (approval) => {
        const { execution, ...design } = plan;
        const checks = execution ? planDefinitionEvidence(plan.requirements, execution.step.stepKey, key => key === execution.step.stepKey ? completeFormDraft(execution)?.definition : undefined) : {};
        return { ...checks, status: approval ? 'Approved' : 'Draft', planId: planHash, planHash, planFile: relative(projectRoot, path), markdownFile: relative(projectRoot, markdownPath), approval: approval ?? null, plan: { ...design,
                execution: execution ? { command: execution.command, actionId: execution.actionId, step: execution.step, initializesRun: execution.initialize === true,
                    ...(execution.standardList ? { standardList: execution.standardList } : {}) } : null } };
    };
    if (command === 'plan approve') {
        requireValue(input.decision === 'reviewed' || input.decision === 'direct', 'InvalidObjectPlanDecision', 'decision');
        requireValue(plan.manifestHash === cliObjectPlanPublication(release).manifestHash, 'ObjectPlanPublicationMismatch', 'planHash');
        requireValue(plan.unresolved.length === 0, 'IncompleteObjectPlan', 'unresolved');
        await publishRecord(approvalPath, input.decision, 'ObjectPlanAlreadyApproved');
    }
    const approval = await readRecord(approvalPath);
    requireValue(approval === undefined || approval === 'reviewed' || approval === 'direct', 'ObjectPlanIntegrityMismatch', 'approval');
    if (command === 'plan next' && !approval)
        return { ...show(), next: plan.unresolved.length ? null
                : { command: 'plan approve', input: { planId: planHash }, requiresUserApproval: true } };
    if (command === 'plan next' && !plan.execution)
        return { ...show(approval), next: null, executionStatus: 'GuidanceOnly' };
    if (command === 'plan start' || command === 'plan next') {
        requireValue(approval, 'ObjectPlanApprovalRequired', 'planHash');
        requireValue(plan.manifestHash === cliObjectPlanPublication(release).manifestHash, 'ObjectPlanPublicationMismatch', 'planHash');
        const execution = plan.execution;
        requireValue(execution, 'ObjectPlanExecutionUnavailable', 'planHash');
        const { identity, step, initialize } = execution;
        const store = await LocalStepStore.open({ directory: String(execution.input.directory), publication: release });
        let run = await store.loadRun(identity.runId).catch(error => {
            if (errorCode(error) !== 'ENOENT')
                throw error;
        });
        if (command === 'plan start') {
            requireValue(initialize, 'ObjectPlanInitializationUnavailable', 'planHash');
            signal?.throwIfAborted();
            if (!run) {
                await verifyCliPreparationResources(release, 'run init', {}, projectRoot, signal);
                signal?.throwIfAborted();
                run = await store.createRun(identity, [step]);
            }
        }
        if (!run) {
            requireValue(initialize, 'ObjectPlanRunMismatch', 'identity');
            return { status: 'AwaitingRun', planHash, next: { command: 'plan start', input: { planId: planHash } } };
        }
        const boundStep = run.steps.find(item => same(item.definition, step));
        requireValue(same(identity, run.identity) && boundStep, 'ObjectPlanRunMismatch', 'identity');
        const attempt = currentAttempt(boundStep), revision = run.revision;
        const checks = planDefinitionEvidence(plan.requirements, step.stepKey, key => {
            const selected = run.steps.find(item => item.definition.stepKey === key);
            const prepared = selected && currentAttempt(selected).prepared;
            if (!prepared || prepared.objectPlanHash !== planHash)
                return undefined;
            const candidate = prepared.request?.candidate ?? (prepared.kind === 'PreparedView' ? prepared.view.candidate : undefined);
            return candidate ? plannedDefinition(candidate.input) : undefined;
        });
        const base = { ...checks, planHash, runId: identity.runId, revision, ...(plan.deferred ? { deferred: plan.deferred } : {}) };
        const nextPrepare = { command: 'plan prepare', input: { planId: planHash, revision,
                ...(commandInputs[execution.command].includes('attempt') ? { attempt: attempt.attempt } : {}) } };
        const recoverFields = step.objectKind === 'Fields' && step.operation === 'Create'
            && attempt.prepared?.request?.candidate.input.target.listType === 1 && attempt.prepared.objectPlanHash === planHash
            && attempt.state === 'WaitingManual' && attempt.result?.status === 'Unknown' && !attempt.result.partialReceipts.length;
        const fieldsNext = recoverFields ? { command: 'fields reconcile', input: {
                identity, revision, stepKey: step.stepKey, attempt: attempt.attempt, directory: store.directory,
            } } : null;
        if (run.cancelled && !execution.standardList)
            return { ...base, status: 'Cancelled', next: fieldsNext };
        // A separately approved root save confirms only the list ID. Child plans retain their own authority.
        if (execution.standardList || (execution.command === 'list prepare-create' && attempt.state === 'Succeeded')) {
            requireValue(!attempt.prepared || attempt.prepared.objectPlanHash === planHash, 'ObjectPlanPreparationMismatch', step.stepKey);
            const coordinator = new ListCoordinator(store, identity, execution.input.listPlan);
            const summary = await coordinator.summary();
            requireValue(summary.revision === revision, 'RevisionConflict', 'revision');
            const common = { ...summary, ...base };
            if (summary.status === 'Succeeded')
                return { ...common, status: 'ReceiptsConfirmed', next: null };
            const listInputs = { identity, listPlan: coordinator.plan, directory: store.directory };
            if (summary.nextStepKey === step.stepKey && !attempt.prepared)
                return { ...common, next: nextPrepare };
            const current = summary.nextStepKey && run.steps.find(item => item.definition.stepKey === summary.nextStepKey);
            if (current) {
                const { objectKind, operation, stepKey } = current.definition;
                if (!execution.standardList || ((objectKind === 'Form' || objectKind === 'View') && operation === 'Update')) {
                    return { ...common, status: 'SeparatePlanRequired', stepKey, next: null };
                }
                const prepared = currentAttempt(current).prepared;
                requireValue(!prepared || prepared.objectPlanHash === planHash, 'ObjectPlanPreparationMismatch', stepKey);
            }
            const status = await listCreateContinuation(coordinator, release, signal);
            requireValue(status.revision === revision, 'RevisionConflict', 'revision');
            const continuation = 'continuation' in status ? status.continuation : undefined;
            const next = continuation && 'command' in continuation
                ? { ...continuation, input: { ...(continuation.command === 'run new-attempt' ? { directory: store.directory } : listInputs),
                        ...('input' in continuation ? continuation.input : {}), revision } }
                : continuation ? { command: 'plan prepare-list-next', input: { planId: planHash, revision },
                    stepKey: continuation.stepKey, calls: continuation.calls, requiredInput: 'listChildReads' } : null;
            return { ...common, ...('upgrade' in status ? { upgrade: status.upgrade } : {}), next };
        }
        const action = release.hostActions?.find(item => item.id === execution.actionId);
        const confirmed = Boolean(attempt.prepared?.objectPlanHash === planHash && confirmedSubmission(run, step.stepKey));
        const details = { stepKey: step.stepKey, attempt: attempt.attempt, state: attempt.state, receiptConfirmed: confirmed };
        if (execution.actionId === 'ScheduledWorkflow/SaveDefinition') {
            const target = step.target;
            requireValue('workflowType' in target && target.workflowType === 3, 'ObjectPlanPublicationMismatch', step.stepKey);
            if (confirmed && plan.publishAfterCreate) {
                const { applicationId, workflowId, key } = target;
                const progress = await new ScheduledWorkflowPublicationStore(store).nextForWorkflow(identity, { applicationId, workflowId, key });
                return { ...base, steps: [details], ...progress };
            }
            if (confirmed)
                return { ...base, status: 'ReceiptsConfirmed', steps: [details], next: null };
            if (attempt.state === 'Pending')
                return { ...base, status: 'Ready', steps: [details], next: nextPrepare };
            if (attempt.state === 'Prepared' && !attempt.fileAction) {
                requireValue(attempt.prepared?.objectPlanHash === planHash, 'ObjectPlanPreparationMismatch', step.stepKey);
                return { ...base, status: 'Prepared', steps: [details], next: { command: action.path.claim,
                        input: { identity, directory: store.directory, revision, stepKey: step.stepKey, attempt: attempt.attempt,
                            workflowAllowedScopes: execution.input.workflowAllowedScopes, approvedRequestHash: attempt.prepared.request.requestHash },
                        requiredInput: 'workflowDraftReads' } };
            }
        }
        if (!action.path.handoff)
            return { ...base, status: 'ActionStatusRequired', steps: [details],
                actionPath: action.path, preparation: nextPrepare, next: null };
        if (confirmed && plan.publishAfterCreate) {
            const target = step.target;
            requireValue(step.objectKind === 'ListWorkflowBundle' && (step.operation === 'Create' || step.operation === 'Update') && 'workflowId' in target
                && 'listId' in target && typeof target.listId === 'string', 'ObjectPlanPublicationMismatch', step.stepKey);
            const { applicationId, listId, workflowId, key } = target;
            const progress = await new ScheduledWorkflowPublicationStore(store).nextForCreatedListWorkflow(identity, { applicationId, listId, workflowId, key }, step.operation === 'Update' && 'objectId' in target ? target.objectId : undefined);
            return { ...base, steps: [details], ...progress };
        }
        if (confirmed)
            return { ...base, status: 'ReceiptsConfirmed', steps: [details], next: null };
        if (attempt.state === 'Pending')
            return { ...base, status: 'Ready', steps: [details], next: nextPrepare };
        if (attempt.state === 'Prepared') {
            requireValue(attempt.prepared?.objectPlanHash === planHash, 'ObjectPlanPreparationMismatch', step.stepKey);
            const keys = commandInputs[action.path.handoff];
            const available = { ...execution.input, identity, revision, stepKey: step.stepKey, attempt: attempt.attempt };
            // The full application baseline is already bound to the prepared request.
            const handoffKeys = action.path.handoff === 'app store-submit-handoff'
                ? keys.filter(key => key !== 'response' && key !== 'compactAppResult') : keys;
            const input = Object.fromEntries(handoffKeys.filter(key => available[key] !== undefined).map(key => [key, available[key]]));
            if (action.path.handoff === 'app store-submit-handoff' && 'category' in step.target && step.target.category === 'Menus')
                input.compactAppResult = true;
            return { ...base, status: 'Prepared', steps: [details], next: { command: action.path.handoff,
                    input: { ...input, directory: store.directory }, remainingInputKeys: handoffKeys.filter(key => !Object.hasOwn(input, key)) } };
        }
        if (attempt.state === 'Failed' && attempt.noWrite?.source === 'VerifiedReadback') {
            return { ...base, status: 'RepairRequired', steps: [details], next: { command: 'run new-attempt',
                    input: { identity, revision, stepKey: step.stepKey, attempt: attempt.attempt, directory: store.directory } } };
        }
        const status = attempt.state === 'Submitting' ? 'AwaitingReceipt'
            : attempt.state === 'Succeeded' ? 'ReceiptUnconfirmed' : attempt.state;
        return { ...base, status,
            steps: [details], next: fieldsNext, ...(attempt.fileAction ? { action: attempt.fileAction } : {}) };
    }
    if (command !== 'plan prepare' && command !== 'plan prepare-list-next')
        return show(approval);
    requireValue(approval, 'ObjectPlanApprovalRequired', 'planHash');
    requireValue(plan.manifestHash === cliObjectPlanPublication(release).manifestHash, 'ObjectPlanPublicationMismatch', 'planHash');
    const execution = plan.execution;
    requireValue(execution, 'ObjectPlanExecutionUnavailable', 'planHash');
    requireValue(typeof input.revision === 'number' && Number.isSafeInteger(input.revision) && input.revision > 0, 'InvalidRevision', 'revision');
    if (command === 'plan prepare-list-next') {
        requireValue(execution.command === 'list prepare-create' && execution.input.listDefaultTitles !== undefined, 'StandardListCreationOutsideScope', 'planHash');
        const { identity } = execution, listPlan = execution.input.listPlan, directory = String(execution.input.directory);
        const store = await LocalStepStore.open({ directory, publication: release });
        const coordinator = new ListCoordinator(store, identity, listPlan);
        const receipt = await coordinator.summary();
        requireValue(receipt.revision === input.revision && receipt.nextStepKey && receipt.nextStepKey !== 'create-list', 'ListStepPaused', receipt.status);
        const run = await store.loadRun(identity.runId);
        requireValue(currentAttempt(run.steps[0]).prepared?.objectPlanHash === planHash, 'ObjectPlanRunMismatch', 'create-list');
        const selected = run.steps.find(entry => entry.definition.stepKey === receipt.nextStepKey);
        const { definition: step } = selected, prepared = currentAttempt(selected).prepared;
        requireValue(!prepared || prepared.objectPlanHash === planHash, 'ObjectPlanPreparationMismatch', step.stepKey);
        const actions = { fields: 'Fields/Create', 'default-form': 'Form/Create', 'default-view': 'View/Create', display: 'FormDisplay/Update' };
        const actionId = actions[step.stepKey];
        const action = release.hostActions?.find(entry => entry.id === actionId);
        requireValue(action && (step.objectKind === 'FormDisplay' ? step.operation === 'Update' : step.operation === 'Create'), 'StandardListCreationOutsideScope', step.stepKey);
        // Only fixed standard templates can derive authority from the parent. Remote reads fill IDs and baselines.
        const result = await prepare('list prepare-standard-child', { identity, listPlan, directory, revision: input.revision,
            listDefaultTitles: execution.input.listDefaultTitles, listChildReads: input.listChildReads }, { planHash, identity, step, toolName: action.toolName });
        return { ...result, objectPlanHash: planHash };
    }
    const attemptInput = commandInputs[execution.command].includes('attempt');
    requireValue(attemptInput === Object.hasOwn(input, 'attempt'), 'ObjectPlanAttemptMismatch', 'attempt');
    if (attemptInput)
        requireValue(typeof input.attempt === 'number' && Number.isSafeInteger(input.attempt) && input.attempt > 0, 'InvalidAttempt', 'attempt');
    signal?.throwIfAborted();
    const snapshots = execution.command === 'list prepare-create' && execution.input.snapshots === undefined
        ? { snapshots: await standardListRootSnapshots(release, execution.step, signal) } : {};
    const result = await prepare(execution.command, { ...execution.input, ...snapshots, revision: input.revision, ...(attemptInput ? { attempt: input.attempt } : {}) }, { planHash, identity: execution.identity, step: execution.step, toolName: execution.toolName,
        ...(execution.step.objectKind === 'ListWorkflowBundle' || plan.operation === 'update' ? { workflowRequirements: plan.requirements } : {}) });
    return { ...result, objectPlanHash: planHash };
}
