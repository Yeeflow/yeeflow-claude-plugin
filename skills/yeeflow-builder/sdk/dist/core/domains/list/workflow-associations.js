import { ProtocolError } from '../../../contracts/values.js';
import { ordinalIgnoreCaseKey as keyOf } from '../../../contracts/ordinal.js';
import { NativeJsonParseError, parseNativeJson } from '../../../contracts/provider-json.js';
const fail = (message) => { throw new ProtocolError('ListAssociationRejected', message); };
const present = (value) => typeof value === 'string' && value.trim().length > 0;
const required = (value, path) => { if (!present(value))
    fail(`${path} is required.`); };
function numericId(id) {
    if (typeof id !== 'string' || !/^-?\d+$/.test(id))
        return;
    const value = BigInt(id);
    return value >= -9223372036854775808n && value <= 9223372036854775807n ? value : undefined;
}
/** Mirrors ValidateListFlowMappings; does not interpret workflow graphs or Mapping.Setting options. */
export function validateListFlowMappings(mappings, workflows) {
    const byKey = new Map(), workflowIds = new Set();
    for (const workflow of workflows) {
        required(workflow.key, 'workflows[].Key');
        const key = keyOf(workflow.key);
        if (byKey.has(key))
            fail(`workflows contains duplicate Key '${workflow.key}'.`);
        byKey.set(key, workflow);
        if (present(workflow.id)) {
            if (workflowIds.has(workflow.id))
                fail('workflows must contain unique id values.');
            workflowIds.add(workflow.id);
        }
    }
    const ids = new Set(), keys = new Set();
    mappings.forEach((mapping, index) => {
        const path = `listFlowMappings[${index}]`;
        if (!mapping)
            fail(`${path} is required.`);
        const value = mapping, id = numericId(value.ID);
        if (id === undefined || id <= 0n || ids.has(id))
            fail(`${path}.ID must be a unique positive value.`);
        ids.add(id);
        required(value.Title, `${path}.Title`);
        required(value.DefKey, `${path}.DefKey`);
        const key = keyOf(value.DefKey);
        if (keys.has(key))
            fail(`${path}.DefKey must be unique.`);
        keys.add(key);
        const workflow = byKey.get(key);
        if (!workflow)
            fail(`${path}.DefKey must reference a workflow Key in workflows.`);
        required(workflow.Name, `workflows[${value.DefKey}].Name`);
        if (workflow.definitionJson == null)
            fail(`workflows[${value.DefKey}].definitionJson is required.`);
        if (workflow.definitionJson.workflowType !== 1)
            fail(`workflows[${value.DefKey}].workflowType must be 1 for a Data List workflow.`);
        let setting;
        if (value.Setting === null)
            fail("Value cannot be null. (Parameter 'json')");
        try {
            setting = parseNativeJson(value.Setting === undefined ? '' : value.Setting);
        }
        catch (error) {
            if (error instanceof NativeJsonParseError)
                fail(`${path}.Setting must be valid JSON: ${error.message}`);
            throw error;
        }
        if (setting === null || typeof setting !== 'object' || Array.isArray(setting) || !Object.hasOwn(setting, 'properties'))
            fail(`${path}.Setting must be a JSON object string.`);
    });
}
/** Normal reminders, legacy CategoryID=0 and workflow triggers use the same product metadata validator. */
export function validateListNotifications(notifications, mappings = []) {
    const mappingIds = new Set(), ids = new Set();
    for (const mapping of mappings) {
        const id = numericId(mapping.ID);
        if (mappingIds.has(id))
            fail(`An item with the same key has already been added. Key: ${id}`);
        mappingIds.add(id);
    }
    notifications.forEach((notification, index) => {
        const path = `notifications[${index}]`;
        if (!notification)
            fail(`${path} is required.`);
        const value = notification, id = numericId(value.ID), category = numericId(value.CategoryID);
        if (id === undefined || id <= 0n || ids.has(id))
            fail(`${path}.ID must be unique and positive.`);
        ids.add(id);
        required(value.Title, `${path}.Title`);
        const hasCategory = value.CategoryID != null && category !== 0n, workflow = category !== undefined && category > 1n;
        if (hasCategory && !workflow)
            fail(`${path}.CategoryID must be omitted (or legacy 0) for a normal reminder or greater than 1 for a workflow trigger notification. ID=${id}, Title='${value.Title}', CategoryID=${value.CategoryID}.`);
        if (value.SendType === 16 && !workflow)
            fail(`${path}.CategoryID must reference a ListFlowMapping for SendType 16. ID=${id}, Title='${value.Title}', CategoryID=${value.CategoryID ?? 'null'}.`);
        if (workflow) {
            if (!mappingIds.has(category))
                fail(`${path}.CategoryID must reference an existing ListFlowMapping ID.`);
            if (value.SendType !== 16)
                fail(`${path}.SendType must be 16 for a workflow trigger notification.`);
            if (![1, 3, 4].includes(value.Type))
                fail(`${path}.Type must be 1, 3, or 4 for a workflow trigger notification.`);
        }
        else if (![1, 2, 4, 8].includes(value.SendType))
            fail(`${path}.SendType must be 1, 2, 4, or 8.`);
        if (value.Type < 1 || value.Type > 5)
            fail(`${path}.Type must be from 1 to 5.`);
        const sender = /^\d+$/.test(value.From) ? numericId(value.From) : undefined;
        if (!workflow && !['', '0'].includes(value.From) && (sender === undefined || sender <= 0n))
            fail(`${path}.From must be empty, '0', or a positive mail-setting ID.`);
        if (![0, 1].includes(value.Status))
            fail(`${path}.Status must be 0 or 1.`);
    });
}
/** Final persisted association stage. An empty trigger collection is a valid complete relationship. */
export function validateCompletedListWorkflowAssociations(mappings, workflows, notifications) {
    const byKey = new Set();
    for (const mapping of mappings) {
        const key = keyOf(mapping.DefKey);
        if (byKey.has(key))
            fail(`Workflow key '${mapping.DefKey}' must be referenced by only one ListFlowMapping.`);
        byKey.add(key);
    }
    for (const workflow of workflows)
        if (!byKey.has(keyOf(workflow.key)))
            fail(`Workflow '${workflow.key}' must be referenced by exactly one ListFlowMapping.`);
    for (const mapping of mappings)
        if (notifications.some(notification => numericId(notification.CategoryID) === numericId(mapping.ID) && ![0, 1].includes(notification.Status)))
            fail(`Workflow-trigger notifications for '${mapping.DefKey}' must have Status 0 or 1.`);
    for (const workflow of workflows)
        if (!present(workflow.id))
            fail(`Workflow '${workflow.key}' must have a persisted ID.`);
}
