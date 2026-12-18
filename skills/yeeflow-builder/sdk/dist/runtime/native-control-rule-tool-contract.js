const text = { type: 'string', minLength: 1 };
const runId = { type: 'string', pattern: '^[1-9][0-9]*$' };
const scalar = { type: ['number', 'string'] };
const schemaObject = (properties, required = []) => ({ type: 'object', additionalProperties: false, properties, ...(required.length ? { required } : {}) });
const reference = (name) => ({ $ref: `#/$defs/${name}` });
const edgeValues = schemaObject({ top: scalar, right: scalar, bottom: scalar, left: scalar });
const edgeSlot = { anyOf: [reference('edgeValues'), { type: 'null' }] };
const units = { type: ['string', 'null'] };
const responsive = (slot, shorthand) => ({ anyOf: [
        { type: 'array', minItems: 2, maxItems: 4, prefixItems: [{ type: 'null' }], items: slot },
        { type: 'object', minProperties: 1, patternProperties: { '^[1-3]$': slot }, additionalProperties: false },
        shorthand,
    ] });
const validationProperties = { failureFormulaArtifactRunId: runId, errorFormulaArtifactRunId: runId };
const validationSchema = (target) => schemaObject({ [target]: text, ...validationProperties }, [target, ...Object.keys(validationProperties)]);
export const nativeControlRuleToolContracts = {
    control_read_rules: {
        event: 'Read Control Rules', keys: ['controlId', 'field'], owners: ['FormControlAgent', 'WorkflowSublistControlAgent', 'DashboardAnalyticsControlAgent'],
        description: 'Read rules and the exact Schema-derived capabilities for one control ID or canonical Sublist field.',
        schema: { ...schemaObject({ controlId: text, field: text }), oneOf: [{ required: ['controlId'] }, { required: ['field'] }] },
    },
    control_upsert_dynamic_display_rule: {
        event: 'Upsert Dynamic Display Rule', keys: ['operation', 'controlId'], owners: ['FormControlAgent', 'WorkflowSublistControlAgent', 'DashboardAnalyticsControlAgent'],
        description: 'Create, update, reorder, or remove one display rule. Create and formula replacement consume a pending Boolean Formula artifact.',
        schema: {
            ...schemaObject({ operation: { enum: ['create', 'update'] }, controlId: text, ruleId: text, formulaArtifactRunId: runId,
                action: { enum: ['hidden', 'show', 'readonly', 'editable', 'set_background', 'set_border_color', 'set_font_color', 'style_class', 'dynamic_icon'] },
                color: { enum: ['red', 'yellow', 'blue', 'black'] },
                actionStyle: schemaObject({ normal: reference('styleState'), hover: reference('styleState') }, ['normal']),
                iconType: { ...text, maxLength: 500 }, insertBeforeRuleId: text, insertAfterRuleId: text, deleted: { type: 'boolean' },
            }, ['operation', 'controlId']),
            $defs: {
                styleState: schemaObject({ color: { type: 'string' }, bgcolor: { type: 'string' }, border: reference('border') }),
                border: schemaObject({ type: { enum: ['99', '0', '1', '2', '3', '4', '5'] }, color: { type: 'string' },
                    width: reference('deviceEdgeValues'), widthu: reference('deviceUnits'), radius: reference('deviceEdgeValues'),
                    radiusUnit: reference('deviceUnits'), boxShadow: reference('boxShadow') }),
                edgeValues, edgeSlot, deviceEdgeValues: responsive(reference('edgeSlot'), reference('edgeValues')),
                deviceUnits: responsive(units, { type: 'string' }),
                boxShadow: schemaObject({ color: { type: 'string' }, x: scalar, y: scalar, blur: scalar, spread: scalar, position: { type: 'string' } }),
            },
        },
    },
    control_apply_custom_validation: {
        event: 'Apply Custom Control Validation', keys: ['controlId'], owners: ['FormControlAgent', 'WorkflowSublistControlAgent'],
        description: 'Append custom validation to a bound control. True means failure; consume distinct Boolean condition and string message Formula artifacts.',
        schema: validationSchema('controlId'),
    },
    sublist_apply_field_validation: {
        event: 'Apply Sublist Field Validation', keys: ['field'], owners: ['WorkflowSublistControlAgent'],
        description: 'Append custom validation to one canonical Sublist field editor and its owned layout copies.',
        schema: validationSchema('field'),
    },
};
