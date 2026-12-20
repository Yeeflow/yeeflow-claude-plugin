export const dashboardStepTypes = Object.freeze(['setvar', 'setdatalist', 'querydata', 'listitem', 'openform',
    'opendashboard', 'wf', 'print', 'http', 'script', 'confirm', 'redirect', 'closeW', 'otheraction', 'ai', 'barcode',
    'nfc', 'invokeservice']);
export const dashboardCollectionStepTypes = Object.freeze(['deleteitem', 'edititem', 'viewitem', 'updatefields', 'triggerlistwf']);
export const dashboardActionSteps = Object.freeze([...dashboardStepTypes, ...dashboardCollectionStepTypes]);
// Snapshot of the published control schemas. A parity test compares this with the resource tree.
export const dashboardControlTypes = Object.freeze([
    'action_button', 'ak-tabs-tab', 'aktabs', 'alert', 'applicantInfo', 'apply-button', 'autonumber',
    'bar-chart', 'barcode', 'calculated', 'calculated-column', 'check-filter', 'check-range', 'checkbox',
    'codein', 'collection', 'colorblock-chart', 'comments', 'container', 'cost-center-picker', 'currency',
    'dashboard-chart', 'data-list', 'date-filter', 'datepicker', 'daterange', 'document-embed', 'document-library',
    'dropbar', 'dynamic-field', 'dynamic-file', 'dynamic-image', 'dynamic-user', 'embed', 'file-upload',
    'flex_grid', 'funnel-chart', 'gallery', 'gantt', 'gap', 'heading', 'hierarchy-filter',
    'hyperlink', 'icon', 'icon-upload', 'icon_list', 'identity-picker', 'input', 'input_number',
    'kanban', 'line', 'line-chart', 'list', 'list-qrcode', 'location-picker', 'lookup',
    'lookup-list', 'metadata', 'mutiple-metadata', 'organization-picker', 'percent', 'picture', 'pie-chart',
    'pivot-table', 'print', 'progress', 'progress-circle', 'radio', 'radio-filter', 'range-filter',
    'rate', 'relative-period', 'remove-filters', 'richtext', 'search-filter', 'section', 'section-column',
    'select-filter', 'signer', 'sorting-filters', 'steps-bar', 'submit-button', 'summary', 'switch',
    'table-v2', 'tag', 'text-editor', 'textarea', 'time', 'timeline-h', 'timeline-v',
    'timer', 'toggle', 'wflog', 'workflowControlPanel', 'workflowHistory',
]);
/** Ext2 is an object in a definition and a JSON string in the MCP carrier. */
export function hasDashboardSourceExtension(extension) {
    if (typeof extension === 'string') {
        try {
            extension = JSON.parse(extension);
        }
        catch {
            return false;
        }
    }
    return extension !== null && typeof extension === 'object' && !Array.isArray(extension)
        && Object.hasOwn(extension, 'src') && extension.src === true;
}
