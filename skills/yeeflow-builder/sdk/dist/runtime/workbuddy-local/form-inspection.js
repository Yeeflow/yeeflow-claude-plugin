import { assertJson, canonicalJson, exact, object, ProtocolError } from '../../contracts/values.js';
const row = (value) => value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value);
export class LocalFormValidationError extends ProtocolError {
    details;
    constructor(details) {
        super('ListFormLintFailed', '/layout');
        this.details = details;
    }
}
export function lintWorkBuddyForm(input) {
    const { layout, readback, fieldIdsByName } = exact(input, ['layout'], ['readback', 'fieldIdsByName'], 'input');
    const diagnostics = [];
    const fields = fieldIdsByName === undefined ? undefined : object(fieldIdsByName, 'fieldIdsByName');
    // The metadata includes negative IDs for system fields.
    if (fields && Object.values(fields).some(id => typeof id !== 'string' || !/^-?[1-9]\d*$/.test(id)))
        throw new ProtocolError('InvalidFormFieldIds', 'fieldIdsByName');
    const report = (path, hint) => diagnostics.push({ path, hint });
    function parse(value) {
        if (typeof value !== 'string')
            return undefined;
        try {
            const result = JSON.parse(value);
            assertJson(result);
            return row(result) ? result : undefined;
        }
        catch {
            return undefined;
        }
    }
    function inspect(value, path) {
        assertJson(value, path);
        const layout = object(value, path);
        const id = typeof layout.LayoutID === 'string' && /^[1-9]\d*$/.test(layout.LayoutID) ? layout.LayoutID : undefined;
        if (!id)
            report(path + '/LayoutID', 'Use the layout ID as a positive decimal string.');
        if (layout.Type !== 1)
            report(path + '/Type', 'Use Type 1 for a list form.');
        if (parse(layout.Ext2)?.src !== true)
            report(path + '/Ext2', 'Serialize {"src":true} as a JSON string.');
        const resources = Array.isArray(layout.LayoutInResources) ? layout.LayoutInResources : [];
        const matches = id ? resources.flatMap((item, index) => row(item) && item.ID === id && item.RefId === id ? [index] : []) : [];
        if (matches.length !== 1) {
            report(path + '/LayoutInResources', 'Include exactly one form resource whose ID and RefId both equal LayoutID.');
            return { id, resource: undefined };
        }
        const index = matches[0];
        const resourcePath = `${path}/LayoutInResources/${index}/Resource`;
        const resource = parse(resources[index].Resource);
        if (!resource || !Array.isArray(resource.children)) {
            report(resourcePath, 'Serialize a list form JSON object with a children array as plain JSON text.');
            return { id, resource: undefined };
        }
        if (Object.hasOwn(resource, 'pagetype'))
            report(resourcePath + '/pagetype', 'Use the list form body from the list form Schema or an existing list form.');
        function inspectControls(controls, path) {
            for (const [index, control] of controls.entries()) {
                if (!row(control))
                    continue;
                const pointer = path + '/' + index;
                if (fields && typeof control.binding === 'string' && Object.hasOwn(fields, control.binding)
                    && control.fieldID !== fields[control.binding])
                    report(pointer + '/fieldID', 'Use the stored field ID that corresponds to this control binding.');
                if (Array.isArray(control.children))
                    inspectControls(control.children, pointer + '/children');
            }
        }
        inspectControls(resource.children, resourcePath + '/children');
        return { id, resource };
    }
    const before = inspect(layout, '/layout');
    if (readback !== undefined) {
        const after = inspect(readback, '/readback');
        if (after.id !== before.id)
            report('/readback/LayoutID', 'Read back the same list form layout that was submitted.');
        if (before.resource && after.resource && canonicalJson(before.resource) !== canonicalJson(after.resource))
            report('/readback/LayoutInResources', 'The persisted form body differs from the submitted JSON. Inspect the readback before treating the save as complete.');
    }
    return { valid: diagnostics.length === 0, diagnostics, coverage: { fieldBindings: fields !== undefined, readback: readback !== undefined } };
}
