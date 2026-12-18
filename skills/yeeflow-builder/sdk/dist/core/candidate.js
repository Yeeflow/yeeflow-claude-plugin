import { checkedComponentPermissionExecutionInput } from './domains/permissions/execution.js';
import { checkedAkAgentNativeSaveInput } from './domains/agent-copilot/native-save.js';
import { checkedAkAgentExecutionInput } from './domains/agent-copilot/execution.js';
import { checkedDashboardExecutionInput } from './domains/dashboard-page/execution.js';
import { checkedDataReportExecutionInput } from './domains/data-report/execution.js';
import { checkedWorkflowExecutionInput } from './domains/workflow/execution.js';
import { checkedFormReportExecutionInput } from './domains/form-report/execution.js';
import { checkedListWorkflowExecutionInput } from './domains/list/workflow-execution.js';
import { checkedAppExecutionInput } from './domains/app/execution.js';
import { assertJson, canonicalJson, deepFreeze, exact, int64, object, requireValue, text } from '../contracts/values.js';
import { validateResourceContents } from '../contracts/fixed-resources.js';
import { DOCUMENT_SAMPLE_PATH } from '../contracts/document-library.js';
function checkUnchanged(prior, next, paths, path = '') {
    if (prior === next || (prior !== undefined && next !== undefined && canonicalJson(prior) === canonicalJson(next)))
        return;
    if (paths.some(allowed => path === allowed || path.startsWith(allowed + '/')))
        return;
    requireValue(prior && next && typeof prior === 'object' && typeof next === 'object' && Array.isArray(prior) === Array.isArray(next), 'ChangeOutsideScope', path);
    for (const key of new Set([...Object.keys(prior), ...Object.keys(next)])) {
        const escaped = key.replace(/~/g, '~0').replace(/\//g, '~1');
        checkUnchanged(prior[key], next[key], paths, `${path}/${escaped}`);
    }
}
/** Protocol and identity checks only. Product Hard Validator runs in the domain prepare path (T07+). */
export function candidate(input) {
    object(input, 'input');
    if (input.objectKind === 'ComponentPermissions')
        return deepFreeze({ kind: 'Candidate', input: checkedComponentPermissionExecutionInput(input) });
    if (input.objectKind === 'AIAgent' || input.objectKind === 'Copilot')
        return deepFreeze({ kind: 'Candidate', input: input.definition.kind === 'NativeAkAgentSaveCandidate' ? checkedAkAgentNativeSaveInput(input) : checkedAkAgentExecutionInput(input) });
    if (input.objectKind === 'Dashboard')
        return deepFreeze({ kind: 'Candidate', input: checkedDashboardExecutionInput(input) });
    if (input.objectKind === 'DataReport')
        return deepFreeze({ kind: 'Candidate', input: checkedDataReportExecutionInput(input) });
    if (input.objectKind === 'FormReport')
        return deepFreeze({ kind: 'Candidate', input: checkedFormReportExecutionInput(input) });
    if (input.objectKind === 'ListWorkflowBundle')
        return deepFreeze({ kind: 'Candidate', input: checkedListWorkflowExecutionInput(input) });
    if (input.objectKind === 'Workflow')
        return deepFreeze({ kind: 'Candidate', input: checkedWorkflowExecutionInput(input) });
    if (input.objectKind === 'AppRoot' || input.objectKind === 'AppResource')
        return deepFreeze({ kind: 'Candidate', input: checkedAppExecutionInput(input) });
    exact(input, ['objectKind', 'operation', 'target', 'definition', 'changedPaths', 'references', 'resources'], ['baseline'], 'input');
    requireValue(['DocumentLibrary', 'BasicList', 'View', 'Form', 'ListInfo', 'Fields', 'FormDisplay', 'Notification', 'PublicForm'].includes(input.objectKind), 'UnsupportedObjectKind', 'objectKind');
    requireValue(['Create', 'Update'].includes(input.operation), 'OperationOutsideScope', 'operation');
    exact(input.target, ['applicationId', 'listId', 'objectId', 'listType'], [], 'target');
    for (const key of ['applicationId', 'listId', 'objectId'])
        int64(input.target[key], `target.${key}`);
    requireValue(input.target.listType === 1 || input.target.listType === 16, 'UnsupportedListType', 'target.listType');
    assertJson(input.definition, 'definition');
    const definition = object(input.definition, 'definition');
    if (input.objectKind === 'BasicList') {
        exact(definition, ['ListID', 'Type', 'Title', 'Description'], ['Fields'], 'BasicList');
        requireValue(input.operation === 'Create' && input.target.listType === 1 && definition.Type === 1
            && definition.ListID === input.target.listId && input.target.objectId === input.target.listId
            && typeof definition.Title === 'string' && definition.Title.trim().length > 0 && typeof definition.Description === 'string', 'InvalidBasicList', 'definition');
        if (definition.Fields !== undefined) {
            requireValue(Array.isArray(definition.Fields) && definition.Fields.length === 1, 'BasicListTitleFieldRequired', 'Fields');
            const field = object(definition.Fields[0], 'Title');
            int64(field.FieldID, 'Title/FieldID');
            requireValue(field.ListID === input.target.listId && field.FieldID !== input.target.listId
                && field.FieldName === 'Title' && field.InternalName === 'Title'
                && typeof field.DisplayName === 'string' && field.DisplayName.trim().length > 0
                && field.Type === 'input' && field.FieldType === 'Text' && field.FieldIndex === 1 && field.IsSystem === true
                && field.Status === 1 && field.IsUnique === false && field.IsFilter === true
                && field.Rules !== null && typeof field.Rules === 'object' && !Array.isArray(field.Rules)
                && field.DefaultValue === '', 'InvalidBasicListTitleField', 'Fields/0');
        }
    }
    if (input.objectKind === 'DocumentLibrary') {
        requireValue(input.target.listType === 16 && definition.Type === 16 && definition.ListID === input.target.listId
            && input.target.objectId === input.target.listId && typeof definition.Title === 'string' && definition.Title.trim().length > 0
            && (typeof definition.Description === 'string' || input.operation === 'Update' && definition.Description === null), 'InvalidDocumentLibrary', 'definition');
        if (input.operation === 'Create')
            exact(definition, ['ListID', 'Type', 'Title', 'Description'], [], 'DocumentLibrary');
        else
            requireValue(Array.isArray(input.changedPaths)
                && input.changedPaths.every(p => ['/Title', '/Description', '/IsVerRecord', '/HasComment', '/IsItemPerm', '/LayoutView'].includes(p)), 'DocumentMetadataOutsideScope', 'changedPaths');
    }
    if (input.objectKind === 'Notification' || input.objectKind === 'PublicForm')
        requireValue((input.objectKind === 'Notification' || input.target.listType === 1)
            && int64(definition.ID) === input.target.objectId && int64(definition.ListID) === input.target.listId, 'IdentityMismatch', input.objectKind);
    if (input.objectKind === 'Notification' && input.target.listType === 16)
        requireValue(Array.isArray(input.resources) && input.resources.some(r => r.relativePath === DOCUMENT_SAMPLE_PATH), 'DocumentNativeFieldContextRequired', 'resources');
    if (input.objectKind === 'View' || input.objectKind === 'Form') {
        requireValue(int64(definition.LayoutID) === input.target.objectId, 'IdentityMismatch', 'LayoutID');
        requireValue(Number.isInteger(definition.Type) && typeof definition.Title === 'string' && Object.hasOwn(definition, 'LayoutView')
            && typeof definition.IsDefault === 'boolean' && typeof definition.IsItemPerm === 'boolean', 'InvalidDefinitionShape', 'View');
    }
    if (input.objectKind === 'ListInfo' || input.objectKind === 'FormDisplay') {
        requireValue(int64(definition.ListID) === input.target.listId && input.target.objectId === input.target.listId, 'IdentityMismatch', 'ListID');
        requireValue(definition.Type === input.target.listType, 'IdentityMismatch', 'Type');
        if (input.objectKind === 'FormDisplay' && !Object.hasOwn(definition, 'Title'))
            exact(definition, ['ListID', 'Type', 'LayoutView'], [], 'FormDisplay');
        else
            requireValue(typeof definition.Title === 'string' && typeof definition.Description === 'string' && Number.isInteger(definition.Status) && Number.isInteger(definition.Flags), 'InvalidDefinitionShape', 'ListInfo');
    }
    requireValue(Array.isArray(input.changedPaths), 'InvalidPaths', 'changedPaths');
    for (const path of input.changedPaths)
        requireValue(typeof path === 'string' && /^\/(?:[^~/]|~[01])+(?:\/(?:[^~/]|~[01])+)*$/.test(path), 'InvalidPath', 'changedPaths');
    if (input.operation === 'Update') {
        assertJson(input.baseline, 'baseline');
        const prior = object(input.baseline, 'baseline');
        const idKey = (input.objectKind === 'Notification' || input.objectKind === 'PublicForm') ? 'ID' : input.objectKind === 'View' || input.objectKind === 'Form' ? 'LayoutID' : 'ListID';
        requireValue(prior[idKey] === definition[idKey], 'IdentityMismatch', `baseline.${idKey}`);
        checkUnchanged(input.baseline, input.definition, input.changedPaths);
    }
    else
        requireValue(input.baseline === undefined, 'UnexpectedBaseline', 'baseline');
    if (input.objectKind === 'FormDisplay') {
        requireValue(input.operation === 'Update' && input.changedPaths.every(p => p === '/LayoutView' || p.startsWith('/LayoutView/')), 'OperationOutsideScope', 'FormDisplay');
    }
    if (input.objectKind === 'Fields') {
        requireValue(input.operation === 'Create', 'FieldsAddOnly', 'operation');
        exact(definition, ['Upserts'], [], 'definition');
        requireValue(Array.isArray(definition.Upserts) && definition.Upserts.length > 0, 'InvalidFields', 'Upserts');
        const ids = new Set();
        const names = new Set();
        for (const value of definition.Upserts) {
            const field = object(value, 'Upserts');
            const id = int64(field.FieldID);
            const name = text(field.FieldName, 'FieldName');
            requireValue(!ids.has(id) && !names.has(name) && field.IsSystem === false, 'InvalidFieldIdentity', 'Upserts');
            for (const key of ['Type', 'DisplayName', 'FieldType', 'InternalName'])
                text(field[key], key);
            requireValue(Number.isInteger(field.FieldIndex) && Number.isInteger(field.Status) && typeof field.IsFilter === 'boolean' && typeof field.IsUnique === 'boolean' && Object.hasOwn(field, 'Rules'), 'InvalidDefinitionShape', 'Field');
            ids.add(id);
            names.add(name);
        }
    }
    requireValue(Array.isArray(input.references) && Array.isArray(input.resources), 'InvalidArray', 'input');
    for (const ref of input.references) {
        exact(ref, ['id', 'kind', 'ownerId'], [], 'references');
        int64(ref.id);
        int64(ref.ownerId);
        requireValue(['Field', 'Form', 'View', 'Principal'].includes(ref.kind), 'InvalidReference', 'kind');
        requireValue(ref.kind === 'Principal' || ref.ownerId === input.target.listId, 'ReferenceOwnerMismatch', 'ownerId');
    }
    validateResourceContents(input.resources);
    // No property is removed or rewritten, including explicit null and opaque strings.
    return deepFreeze({ kind: 'Candidate', input: structuredClone(input) });
}
