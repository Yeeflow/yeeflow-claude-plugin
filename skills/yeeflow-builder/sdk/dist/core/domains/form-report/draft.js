import { requireValue } from '../../../contracts/values.js';
import { requireFixedResource } from '../../../contracts/fixed-resources.js';
import { REAL_SOURCE_FORM_REPORT_REQUIREMENTS, validateRealSourceFormReportResources } from './real-source.js';
export const FORM_REPORT_DRAFT_REQUIREMENTS = REAL_SOURCE_FORM_REPORT_REQUIREMENTS;
export function validateFormReportDraftResources(resources) {
    validateRealSourceFormReportResources(resources);
    return [...resources];
}
export const FORM_REPORT_STATUS_REPAIR_REQUIREMENTS = FORM_REPORT_DRAFT_REQUIREMENTS;
export function validateFormReportStatusRepairResources(resources) {
    const original = validateFormReportDraftResources(resources);
    const schema = JSON.parse(requireFixedResource(resources, 'schemas/workflow/formreport/schema.json', 'Schema').content);
    requireValue(schema.properties?.listInfo?.properties?.Status?.const === 1, 'ReportRepairContractMismatch', 'listInfo/Status');
    return original;
}
