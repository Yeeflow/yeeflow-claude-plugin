/** Finite UAT test namespace. Every trigger also requires this exact record marker. */
export function isIsolatedListWorkflowKey(key) {
    return typeof key === 'string' && /^t15-uat-list-workflow-runtime-20261109-[0-9a-f]{16}$/.test(key);
}
export function listWorkflowCaseLabel(key) {
    return isIsolatedListWorkflowKey(key) ? { name: 'T15 UAT Runtime ' + key.slice(-16),
        description: 'Isolated UAT runtime test; triggers only records with T12UATText=' + key + '; no email.' } : null;
}
