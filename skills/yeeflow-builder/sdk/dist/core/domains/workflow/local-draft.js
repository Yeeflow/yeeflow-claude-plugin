import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { WorkflowGraphValidationError } from '../../../contracts/workflow-validation-error.js';
import { assertJson, deepFreeze, exact, object, requireValue, text } from '../../../contracts/values.js';
import { prepareFormSectionWithIdAllocator } from '../form/sections.js';
import { isUnsupportedWorkflowFormControlType } from '../form/control-build.js';
import { canonicalFormControlType } from '../form/legacy.js';
import { copyWorkflowForm } from './form-copy.js';
import { initializeWorkflowFormWithIdAllocator } from './form-state.js';
import { validateWorkflowFormDefinition, validateWorkflowForms, WorkflowFormValidationError } from './form.js';
import { createWorkflowDefinitionValidationContext, validateFinalizedApprovalDefinitionStages } from './full-definition.js';
import { lintApprovalDesignerGraph } from './designer-lint.js';
import { initializeWorkflowDefinition } from './initialization.js';
import { withSequentialApprovalLayoutIfMissing } from './sequential-layout.js';
import { buildStandardWorkflowSublist } from './standard-sublist.js';
const guid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const optionalText = (value, path) => value === undefined ? undefined : text(value, path);
export async function prepareLocalApprovalWorkflow(input, resources, nextId, compileComponent) {
    assertJson(input);
    const { workflow, variables, forms, childshapes, graphMode, approvalSteps } = exact(input, ['workflow', 'variables', 'forms'], ['childshapes', 'graphMode', 'approvalSteps'], 'workflowInput');
    requireValue(approvalSteps === undefined || childshapes === undefined && graphMode !== 'designer', 'InvalidWorkflowGraphMode', 'workflowInput.approvalSteps');
    requireValue(graphMode === undefined || graphMode === 'builder' || graphMode === 'designer', 'InvalidWorkflowGraphMode', 'workflowInput.graphMode');
    const designer = graphMode === 'designer';
    requireValue(!designer || childshapes !== undefined, 'InvalidWorkflowGraph', 'workflowInput.childshapes');
    const metadata = exact(workflow, ['key', 'name', 'description', 'workflowType'], [], 'workflowInput.workflow');
    requireValue(metadata.workflowType === 2, 'InvalidWorkflowType', 'workflowInput.workflow.workflowType');
    requireValue(typeof metadata.description === 'string', 'InvalidString', 'workflowInput.workflow.description');
    // Published approval graphs can omit the empty runtime-only registry.
    const legacyVariables = designer ? object(variables, 'workflowInput.variables') : undefined;
    const inputVariables = legacyVariables && !Object.hasOwn(legacyVariables, 'tempVars')
        ? { ...legacyVariables, tempVars: [] } : variables;
    const root = initializeWorkflowDefinition({
        workflow: { key: text(metadata.key, 'workflow.key'), name: text(metadata.name, 'workflow.name'), description: metadata.description, workflowType: 2 },
        variables: inputVariables,
    }, resources);
    const registry = root.definitionJson.variables;
    requireValue(Array.isArray(forms) && forms.length >= (designer ? 1 : 2) && forms.length <= 64, 'WorkflowApprovalFormsRequired', 'workflowInput.forms');
    requireValue(childshapes === undefined || Array.isArray(childshapes) && childshapes.length > 0, 'InvalidWorkflowGraph', 'workflowInput.childshapes');
    const pages = [];
    const omittedControls = [];
    const omissionKeys = new Set();
    const reservedIds = new Set();
    const formInputs = forms.map((entry, index) => {
        const path = 'workflowInput.forms[' + index + ']';
        const { id, name, type, sampleFile, description, sections, copyFrom } = exact(entry, ['name', 'type'], ['id', 'description', 'sampleFile', 'sections', 'copyFrom'], path);
        requireValue(type === 1 || type === 2 || type === 5, 'InvalidWorkflowFormType', path + '.type');
        const formId = id === undefined ? nextId() : text(id, path + '.id');
        requireValue(guid.test(formId) && !reservedIds.has(formId.toLowerCase()), 'InvalidWorkflowFormId', path + '.id');
        reservedIds.add(formId.toLowerCase());
        requireValue((sections === undefined || Array.isArray(sections) && sections.length <= 64), 'InvalidWorkflowFormSections', path + '.sections');
        requireValue(description === undefined || typeof description === 'string', 'InvalidString', path + '.description');
        requireValue(copyFrom === undefined || type !== 1 && sampleFile === undefined && description === undefined, 'WorkflowFormCopyConflict', path);
        return { path, formId, name: text(name, path + '.name'), type: type, description: description ?? '',
            sampleFile: optionalText(sampleFile, path + '.sampleFile'), copyFrom: optionalText(copyFrom, path + '.copyFrom'), sections: sections ?? [] };
    });
    requireValue(formInputs.filter(form => form.type === 1).length === 1 && (designer || formInputs.some(form => form.type === 2)), 'WorkflowApprovalFormsRequired', designer ? 'provide one request form' : 'provide one request form and at least one task form');
    for (const form of formInputs) {
        let definition;
        if (form.copyFrom !== undefined) {
            const source = pages.find(page => page.id === form.copyFrom);
            requireValue(source && form.type !== 1, 'WorkflowFormCopySourceRequired', form.path + '.copyFrom');
            const copied = copyWorkflowForm(source, form.name.trim(), form.type, form.formId);
            assertJson(copied);
            definition = copied;
        }
        else {
            definition = initializeWorkflowFormWithIdAllocator({
                name: form.name, type: form.type, description: form.description, reservedId: form.formId,
                sampleFile: form.sampleFile ?? null, resources,
            }, nextId).definition;
        }
        const sectionKeys = new Set();
        for (const rawSection of form.sections) {
            const { templateId, sectionKey, contents } = exact(rawSection, ['templateId', 'contents'], ['sectionKey'], form.path + '.sections');
            assertJson(contents);
            const key = optionalText(sectionKey, form.path + '.sectionKey') ?? null;
            requireValue(key === null || !sectionKeys.has(key), 'DuplicateWorkflowFormSection', form.path + '.sectionKey');
            if (key !== null)
                sectionKeys.add(key);
            const checked = checkSectionInput(contents, form.path, registry);
            omittedControls.push(...checked.omitted.map(item => ({ formName: form.name, ...item })));
            const prepared = await prepareFormSectionWithIdAllocator(definition, text(templateId, form.path + '.templateId'), checked.contents, key, resources, nextId, { workflowContext: { kind: 'workflow', workflowVariables: registry }, compileComponent,
                buildStandardSublist: configuration => buildStandardWorkflowSublist(configuration, registry, resources, nextId) });
            requireValue(!prepared.error, 'WorkflowFormConstructionFailed', prepared.error?.message ?? form.path);
            definition = prepared.definition;
            for (const request of prepared.requests) {
                const placement = request.resumeData;
                const controlType = placement.Type ?? 'unknown';
                const omissionKey = placement.Kind === 'property'
                    ? placement.ControlId ?? placement.NvLabel ?? `${placement.ParentControlId}:${placement.DisplayIndex}`
                    : `${placement.ParentControlId}:${placement.DisplayIndex}:${placement.NvLabel ?? ''}`;
                const uniqueOmissionKey = `${form.formId}:${omissionKey}:${controlType}`;
                if (omissionKeys.has(uniqueOmissionKey))
                    continue;
                omissionKeys.add(uniqueOmissionKey);
                omittedControls.push({ formName: form.name, controlType,
                    controlKey: placement.NvLabel, requiredAgent: request.agentType,
                    reason: `This local create path has no ${request.agentType} artifact handoff.` });
                if (placement.Kind === 'property' && placement.ControlId !== null)
                    removeControlById(definition, placement.ControlId);
            }
        }
        const validated = validateWorkflowFormDefinition(definition, { resources }, registry);
        if (!validated.valid)
            throw new WorkflowFormValidationError(form.formId, validated.issues);
        pages.push(validated.definition);
    }
    let graph = childshapes;
    if (approvalSteps !== undefined) {
        requireValue(Array.isArray(approvalSteps) && approvalSteps.length > 0 && approvalSteps.length <= 64, 'InvalidApprovalSteps', 'workflowInput.approvalSteps');
        const template = (type) => JSON.parse(requireFixedResource(resources, `samples/workflow/node/${type}/default.json`, 'Sample').content);
        const make = (type) => { const node = template(type), id = nextId(); node.id = id; node.resourceid = id; delete node.incoming; delete node.outgoing; delete node.source; delete node.target; return node; };
        const start = make('StartNoneEvent'), end = make('EndNoneEvent');
        start.properties.taskurl = pages.find(page => page.type === 1).id;
        const tasks = approvalSteps.map((raw, index) => {
            const step = exact(raw, ['name', 'taskFormId', 'assignments'], [], `approvalSteps[${index}]`);
            const taskFormId = text(step.taskFormId, 'taskFormId');
            requireValue(pages.some(page => page.type === 2 && page.id === taskFormId), 'WorkflowTaskFormRequired', taskFormId);
            requireValue(Array.isArray(step.assignments) && step.assignments.length > 0, 'WorkflowAssignmentRequired', `approvalSteps[${index}]`);
            const task = make('MultiAssignmentTask');
            task.properties.name = text(step.name, 'name');
            task.properties.taskurl = taskFormId;
            task.properties.usertaskassignment = structuredClone(step.assignments);
            return task;
        });
        const nodes = [start, ...tasks, end];
        nodes.forEach((node, index) => { node.position = { x: index * 200, y: 0 }; });
        const refs = (node) => ({ id: node.id, resourceid: node.resourceid });
        const routes = nodes.slice(1).map((target, index) => {
            const source = nodes[index], route = make('SequenceFlow');
            source.outgoing = [refs(route)];
            target.incoming = [refs(route)];
            route.source = refs(source);
            route.target = refs(target);
            return route;
        });
        graph = [...nodes, ...routes];
    }
    const body = {
        variables: registry, pageurls: pages, childshapes: graph === undefined ? [] : structuredClone(graph),
        workflowType: 2, graphver: 2,
    };
    const lint = designer ? lintApprovalDesignerGraph(childshapes, {
        variables: registry, pageTypesById: new Map(pages.map(page => [page.id.toLowerCase(), page.type])),
    }) : undefined;
    if (lint && !lint.valid)
        throw new WorkflowGraphValidationError('WorkflowDesignerLintFailed', lint.diagnostics, 'The supplied Designer graph failed local lint checks.');
    const definitionJson = graph === undefined || designer ? body : withSequentialApprovalLayoutIfMissing(body);
    if (graph === undefined || designer)
        validateWorkflowForms(pages, registry, false, { resources });
    else
        validateFinalizedApprovalDefinitionStages(definitionJson, { resources }, createWorkflowDefinitionValidationContext(definitionJson, { resources }));
    return deepFreeze({ definition: { ...root, definitionJson }, validation: { formsValidated: true, graphValidated: graph !== undefined && !designer,
            requestedControlsComplete: omittedControls.length === 0,
            ...(lint ? { designerLint: lint, productValidation: 'Unknown' } : {}) },
        nativeSubmit: false, formalIdentity: null, ...(omittedControls.length ? { omittedControls } : {}) });
}
function checkSectionInput(contents, path, variables) {
    requireValue(Array.isArray(contents), 'InvalidWorkflowFormSectionContents', path);
    const filtered = [], omitted = [];
    for (const [columnIndex, column] of contents.entries()) {
        if (column === null) {
            filtered.push(null);
            continue;
        }
        const { controls, title, description } = exact(column, ['controls'], ['title', 'description'], path + '.contents');
        requireValue((title === undefined || typeof title === 'string') && (description === undefined || typeof description === 'string')
            && Array.isArray(controls) && controls.length <= 64, 'InvalidWorkflowFormSectionContents', path);
        const supported = [];
        for (const rawControl of controls) {
            const control = exact(rawControl, ['type'], ['properties', 'requirement', 'placeholder', 'nv_label', 'sublist', 'componentSource', 'title'], path + '.control');
            const type = canonicalFormControlType(text(control.type, path + '.control.type').trim());
            requireValue(control.sublist === undefined || type === 'list', 'InvalidWorkflowSublistControl', path + '.control');
            if (isUnsupportedWorkflowFormControlType(type)) {
                omitted.push({ controlType: type, controlKey: typeof control.nv_label === 'string' ? control.nv_label : null,
                    reason: 'This control type is not supported on Workflow Forms.' });
                continue;
            }
            const properties = control.properties;
            if (properties !== undefined) {
                requireValue(Array.isArray(properties), 'InvalidWorkflowFormControlProperties', path);
                for (const rawProperty of properties) {
                    const { path: pointer, value } = exact(rawProperty, ['path', 'value'], [], path + '.properties');
                    requireValue(typeof pointer === 'string' && !pointer.split('/').some(part => ['__proto__', 'prototype', 'constructor'].includes(part)), 'UnsafeWorkflowFormProperty', path + '.properties');
                    if (pointer === '/binding') {
                        const binding = text(value, path + '.control.binding');
                        const registered = binding.startsWith('__filter_') ? variables.filter.some(variable => variable.id === binding.slice(9))
                            : binding.startsWith('__temp_') ? variables.tempVars.some(variable => variable.id === binding.slice(7))
                                : [...variables.basic, ...variables.listref].some(variable => variable.id === binding);
                        requireValue(registered, 'WorkflowFormVariableNotFound', path + '.control.binding');
                    }
                }
            }
            if (type === 'lookup' || type === 'lookup-list')
                validateLookupControl(control, type, path + `.contents[${columnIndex}]`, variables);
            if (control.title !== undefined) {
                requireValue(type === 'heading' && typeof control.title === 'string' && control.requirement === undefined
                    && control.componentSource === undefined && properties === undefined, 'InvalidWorkflowHeading', path + '.control.title');
                supported.push({ type, ...(typeof control.nv_label === 'string' ? { nv_label: control.nv_label } : {}),
                    ...(typeof control.placeholder === 'string' ? { placeholder: control.placeholder } : {}),
                    properties: [{ path: '/attrs/headc/title/value', value: control.title }] });
                continue;
            }
            requireValue(control.componentSource === undefined || type === 'codein' && typeof control.componentSource === 'string'
                && properties === undefined && control.requirement === undefined, 'InvalidWorkflowComponentSource', path + '.control');
            supported.push(rawControl);
        }
        const filteredColumn = { controls: supported };
        if (title !== undefined)
            filteredColumn.title = title;
        if (description !== undefined)
            filteredColumn.description = description;
        filtered.push(filteredColumn);
    }
    return { contents: filtered, omitted };
}
function controlProperty(control, pointer) {
    if (!Array.isArray(control.properties))
        return undefined;
    const match = control.properties.find(value => value !== null && typeof value === 'object' && !Array.isArray(value)
        && value.path === pointer && Object.hasOwn(value, 'value'));
    return match?.value;
}
function validateLookupControl(control, type, path, variables) {
    const binding = controlProperty(control, '/binding'), appId = controlProperty(control, '/attrs/appid');
    const listSetId = controlProperty(control, '/attrs/listsetid'), listId = controlProperty(control, '/attrs/listid');
    const listField = controlProperty(control, '/attrs/listfield');
    requireValue(typeof binding === 'string' && typeof appId === 'number' && Number.isInteger(appId) && appId > 0
        && typeof listSetId === 'string' && listSetId.length > 0 && typeof listId === 'string'
        && typeof listField === 'string' && listField.length > 0, 'WorkflowFormLookupMetadataRequired', path + '.properties');
    const source = variables.basic.find(variable => variable.id === binding);
    requireValue(source?.type === 'lookup' && source.value !== undefined && source.value !== null && typeof source.value === 'object' && !Array.isArray(source.value)
        && source.value.ListID === listId, 'WorkflowFormLookupBindingInvalid', path + '.properties');
    const reference = source.value;
    requireValue(reference.AppID === appId && reference.ListSetID === listSetId, 'WorkflowFormLookupBindingInvalid', path + '.properties');
    if (type === 'lookup-list') {
        const additionList = controlProperty(control, '/attrs/addition-list');
        const receiving = variables.basic.find(variable => variable.id === additionList);
        requireValue(typeof additionList === 'string' && receiving?.type === 'list' && typeof receiving.value === 'string'
            && variables.listref.some(list => list.id === receiving.value), 'WorkflowFormLookupListBindingInvalid', path + '.properties');
    }
}
function removeControlById(root, id) {
    if (Array.isArray(root)) {
        for (let index = root.length - 1; index >= 0; index--) {
            const item = root[index];
            if (item !== null && typeof item === 'object' && !Array.isArray(item) && item.id === id) {
                root.splice(index, 1);
                return true;
            }
            if (item !== null && typeof item === 'object' && !Array.isArray(item) && Array.isArray(item.children)
                && removeControlById(item.children, id))
                return true;
        }
    }
    else if (root !== null && typeof root === 'object') {
        for (const value of Object.values(root))
            if (value !== null && typeof value === 'object' && removeControlById(value, id))
                return true;
    }
    return false;
}
