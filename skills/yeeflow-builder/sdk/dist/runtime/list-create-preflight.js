import { hasCalculatedFieldFormula } from '../core/index.js';
import { parseMcpBody } from '../adapters/index.js';
import { exact, requireValue } from '../contracts/values.js';
import { basicListPlanHash } from './list-coordinator.js';
import { listOperationMismatches } from './list-operation-contract.js';
import { planStandardListDefaults } from './standard-list-defaults.js';
const defaultOperations = {
    create: ['create'],
    discover: ['create', 'update'],
};
function checks(plan, defaults) {
    requireValue(!plan.notificationId, 'ListCreatePreflightOutsideScope', 'notification');
    requireValue(defaults === 'create' || defaults === 'discover', 'InvalidListDefaultOperations', 'defaults');
    const operations = [
        { target: 'List', operation: 'create' },
        { target: 'List', operation: 'update' },
    ];
    if (plan.fields.length)
        operations.push({ target: 'Fields', operation: 'create' });
    for (const operation of defaultOperations[defaults]) {
        operations.push({ target: 'Form', operation }, { target: 'View', operation });
    }
    return operations.map(check => {
        const mode = check.operation === 'create' ? 'Create' : 'Update';
        return { ...check, id: `${check.target}/${mode}`, arguments: { target: check.target, mode } };
    });
}
/** Contract discovery is available before the List exists. The host owns the connector session. */
export function listCreatePreflight(plan, defaults, responses) {
    const planHash = basicListPlanHash(plan);
    const incomplete = plan.fields.filter(field => field.type.trim() === 'calculated-column' && !hasCalculatedFieldFormula(field));
    if (incomplete.length) {
        return { status: 'Failed', planHash, error: {
                code: 'ListFieldFormulaDefinitionRequired',
                operations: incomplete.map(field => ({ id: 'Fields/Create', fieldName: field.displayName, compatible: false })),
            }, remoteWrite: false };
    }
    return checkPreflightContracts(plan, defaults, planHash, responses);
}
function checkPreflightContracts(plan, defaults, planHash, responses) {
    const { form: formFields, view: viewFields } = planStandardListDefaults(plan);
    const defaultFields = { form: formFields, view: viewFields };
    const operations = checks(plan, defaults);
    if (responses === undefined) {
        return { status: 'NeedsReads', planHash, defaultFields, calls: operations.map(check => ({
                id: check.id, toolName: 'appbuilder_list_contract', arguments: check.arguments,
            })) };
    }
    exact(responses, operations.map(check => check.id), [], 'listPreflightContracts');
    const contracts = operations.map(check => {
        const mismatchedFields = listOperationMismatches(parseMcpBody(responses[check.id]), check.target, check.arguments.mode);
        return { id: check.id, compatible: mismatchedFields.length === 0, mismatchedFields };
    });
    const mismatches = contracts.filter(contract => !contract.compatible);
    return mismatches.length
        ? { status: 'Failed', planHash, error: { code: 'OperationContractMismatch', operations: mismatches }, remoteWrite: false }
        : { status: 'Ready', planHash, defaultFields, contracts, remoteWrite: false };
}
export function requireListCreatePreflight(plan, evidence) {
    requireValue(evidence, 'ListCreatePreflightRequired', 'listCreateReads.preflight');
    exact(evidence, ['defaults', 'contracts'], [], 'listCreateReads.preflight');
    const result = checkPreflightContracts(plan, evidence.defaults, basicListPlanHash(plan), evidence.contracts);
    requireValue(result.status === 'Ready', 'OperationContractMismatch', result.status === 'Failed' ? result.error.operations.map(operation => operation.id).join(', ') : 'listCreateReads.preflight');
    return evidence.defaults;
}
