import { assertJson, canonicalJson, deepFreeze, int64, object, requireValue } from '../contracts/values.js';
import pins from '../contracts/native-form.generated.js';
const asJson = (value) => { assertJson(value); return value; };
const same = (a, b) => canonicalJson(asJson(a)) === canonicalJson(asJson(b));
/** Native form page carrier, independent from the domain LayoutView tree. */
export function encodeForm(definition, target) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    int64(target.objectId, 'objectId');
    requireValue((target.listType === 1 || target.listType === 16) && definition.LayoutID === target.objectId
        && definition.Type === 1 && definition.IsDefault === false, 'FormOwnerMismatch', 'target/definition');
    requireValue(definition.Ext2 != null && object(definition.Ext2, 'Ext2').src === true, 'UnsupportedFormCarrier', 'Ext2/src');
    return { applicationId: target.applicationId, listId: target.listId, kind: 'Form', input: { Mode: 'Create', ObjectId: target.objectId,
            Definition: { Layout: { ListID: target.listId, LayoutID: target.objectId, Type: 1, Title: definition.Title, LayoutView: null,
                    Ext2: JSON.stringify(definition.Ext2), IsDefault: false, IsItemPerm: false,
                    LayoutInResources: [{ ID: target.objectId, RefId: target.objectId, Resource: JSON.stringify(definition.LayoutView) }] } } } };
}
export function encodeFormDisplay(definition, target) {
    int64(target.applicationId, 'applicationId');
    int64(target.listId, 'listId');
    requireValue((target.listType === 1 || target.listType === 16) && target.objectId === target.listId && definition.ListID === target.listId && definition.Type === target.listType, 'FormDisplayOwnerMismatch', 'target/definition');
    object(definition.LayoutView, 'LayoutView');
    return { applicationId: target.applicationId, listId: target.listId, input: { Mode: 'Update', Metadata: { LayoutView: JSON.stringify(definition.LayoutView) } } };
}
/** Complete necessary-read carrier for an observed Form. */
export function decodeFormUpdateLayout(value, target) {
    const wire = object(value, 'Layout');
    asJson(wire);
    const args = { applicationId: target.applicationId, listId: target.listId, kind: 'Form', input: { Mode: 'Update', ObjectId: target.objectId, Definition: { Layout: wire } } };
    validateFormWire(args, pins.formOperation.InputSchema);
    requireValue((target.listType === 1 || target.listType === 16) && wire.ListID === target.listId && wire.LayoutID === target.objectId && wire.Type === 1, 'FormOwnerMismatch', 'Layout');
    // The reviewed Form/Update schema allows both omission and null. Keep the original key presence for encoding.
    requireValue(typeof wire.Title === 'string' && (!Object.hasOwn(wire, 'LayoutView') || wire.LayoutView === null)
        && wire.IsDefault === false && typeof wire.IsItemPerm === 'boolean'
        && typeof wire.Ext2 === 'string' && Array.isArray(wire.LayoutInResources), 'IncompleteFormBaseline', 'Layout');
    const ext = object(JSON.parse(wire.Ext2), 'Ext2');
    requireValue(ext.src === true, 'UnsupportedFormCarrier', 'Ext2/src');
    const indexes = wire.LayoutInResources.flatMap((v, i) => {
        const r = object(v, 'LayoutInResources');
        return r.ID === target.objectId && r.RefId === target.objectId ? [i] : [];
    });
    requireValue(indexes.length === 1, 'AmbiguousFormResource', 'LayoutInResources');
    const resourceIndex = indexes[0], resource = object(wire.LayoutInResources[resourceIndex], 'Resource');
    requireValue(typeof resource.Resource === 'string', 'IncompleteFormBaseline', 'Resource');
    const tree = object(JSON.parse(resource.Resource), 'Resource');
    asJson(tree);
    const definition = { ...structuredClone(wire), LayoutView: tree, Ext2: ext };
    return deepFreeze({ target: structuredClone(target), wire: structuredClone(wire), definition, resourceIndex });
}
/** Full replacement preserves every unedited string, null, permission and auxiliary resource. */
export function encodeFormUpdate(decoded, definition) {
    int64(decoded.target.applicationId, 'applicationId');
    int64(decoded.target.listId, 'listId');
    int64(decoded.target.objectId, 'objectId');
    requireValue((decoded.target.listType === 1 || decoded.target.listType === 16) && definition.LayoutID === decoded.target.objectId
        && definition.Type === 1, 'FormOwnerMismatch', 'target/definition');
    const original = decodeFormUpdateLayout(decoded.wire, decoded.target);
    requireValue(same(original.definition, decoded.definition) && decoded.resourceIndex === original.resourceIndex, 'BaselineCodecMismatch', 'Form');
    const restored = { ...structuredClone(definition), Title: original.definition.Title, LayoutView: original.definition.LayoutView };
    requireValue(same(restored, original.definition), 'FormCodecChangeOutsideTree', 'definition');
    const wire = structuredClone(decoded.wire);
    if (definition.Title !== original.definition.Title) {
        requireValue(typeof definition.Title === 'string' && definition.Title.trim().length > 0, 'InvalidFormTitle', 'Title');
        wire.Title = definition.Title;
    }
    if (!same(definition.LayoutView, original.definition.LayoutView)) {
        const resource = object(wire.LayoutInResources[decoded.resourceIndex], 'Resource');
        resource.Resource = canonicalJson(asJson(definition.LayoutView));
    }
    const args = { applicationId: decoded.target.applicationId, listId: decoded.target.listId, kind: 'Form',
        input: { Mode: 'Update', ObjectId: decoded.target.objectId, Definition: { Layout: wire } } };
    validateFormWire(args, pins.formOperation.InputSchema);
    return args;
}
/** Validate every emitted field against the actual finite input schema. Unknown fields fail closed. */
export function validateFormWire(value, schemaValue, path = 'arguments', compatibility) {
    const schema = object(schemaValue, 'schema');
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actual = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    requireValue(types.includes(actual) || actual === 'number' && types.includes('integer') && Number.isSafeInteger(value), 'FormWireType', path);
    if (schema.enum)
        requireValue(Array.isArray(schema.enum) && schema.enum.includes(value), 'FormWireEnum', path);
    if (schema.format === 'int64') {
        const retainedZero = compatibility?.unchangedWorkflowDeploymentZero === true && value === '0'
            && path === 'arguments/input/Definition/WorkflowBundle/Workflow/DeployedDefID';
        // Zero is an Int64 state sentinel, allowed only after the Bundle adapter checks the unchanged baseline.
        if (!retainedZero)
            int64(value, path);
    }
    if (Array.isArray(value))
        for (const [i, child] of value.entries())
            validateFormWire(child, schema.items, path + '/' + i, compatibility);
    else if (value && typeof value === 'object') {
        const record = object(value, path), properties = object(schema.properties, 'properties');
        for (const key of schema.required ?? [])
            requireValue(Object.hasOwn(record, key), 'FormWireRequired', path + '/' + key);
        for (const [key, child] of Object.entries(record)) {
            requireValue(Object.hasOwn(properties, key), 'FormWireUnknownMember', path + '/' + key);
            validateFormWire(child, properties[key], path + '/' + key, compatibility);
        }
    }
}
