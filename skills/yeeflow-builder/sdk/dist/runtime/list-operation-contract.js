import { object, requireValue } from '../contracts/values.js';
const carriers = {
    List: { ToolName: 'appbuilder_list_write', DefinitionMember: 'Metadata' },
    Fields: { ToolName: 'appbuilder_list_fields_write', DefinitionMember: 'Fields' },
    Form: { ToolName: 'appbuilder_list_object_write', DefinitionMember: 'Layout' },
    View: { ToolName: 'appbuilder_list_object_write', DefinitionMember: 'Layout' },
    PublicForm: { ToolName: 'appbuilder_list_object_write', DefinitionMember: 'PublicForm' },
    Notification: { ToolName: 'appbuilder_list_object_write', DefinitionMember: 'Notification' },
    SampleRecords: { ToolName: 'appbuilder_list_sample_records_create', DefinitionMember: 'records' },
};
export function listOperationMismatches(value, target, mode) {
    const observed = object(value, 'contract');
    const expected = { Target: target, Mode: mode, ...carriers[target] };
    return Object.entries(expected).filter(([field, value]) => observed[field] !== value).map(([field]) => field);
}
export function requireListOperation(value, target, mode) {
    const mismatches = listOperationMismatches(value, target, mode);
    requireValue(mismatches.length === 0, 'OperationContractMismatch', mismatches.join(','));
}
