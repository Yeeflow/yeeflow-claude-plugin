/** Human-confirmed UAT persistence semantics; not a server identity echo or a retry guarantee. */
export const WORKFLOW_SAVE_CONTRACT = {
    formatVersion: 'T20-PreservedSave-1.0',
    confirmedOn: '2026-11-10',
    confirmation: '`Status=0` 就代表完成保存成功。  成功会保留传入的信息。',
    environment: 'uat', componentType: 'ApprovalForm', workflowType: 2,
    completionStatus: 0, preservesSubmittedInformation: true,
    identitySource: 'CompletedSaveAndPreservedRequest',
};
