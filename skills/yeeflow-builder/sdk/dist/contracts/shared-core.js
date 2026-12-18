/** Pure shared operations; this protocol has no Host mutation or business execution command. */
export const SHARED_CORE_OPERATIONS = Object.freeze([
    'jsonSchema.evaluate', 'customCode.check', 'workflow.initializeDefinition', 'workflow.copyForm', 'list.configureLayout', 'list.defaultViewColumns',
    'list.defaultInfo', 'list.defaultFields', 'list.configureFields', 'list.initializeForm', 'list.insertFormControls',
    'list.insertFormFields', 'list.validateForm', 'dataReport.prepareGraphDefinition', 'permissions.prepareChanges', 'resources.controlBehaviorSummary', 'resources.buildInstructions'
]);
