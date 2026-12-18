import { NativeJsonDomNode, NativeJsonDomObject, NativeJsonDomArray, NativeJsonDomValue, nativeJsonDomTypes } from '../../native-json-dom.js';
export const nativeFormReportDefinitionSchemaPath = 'schemas/workflow/formreport/schema.json';
export class NativeFormReportConfigurationError extends Error {
    exceptionType = 'AIBuilderConfigurationException';
}
const string = (value) => NativeJsonDomValue.create(value, nativeJsonDomTypes.string);
/** Complete original recursive AllowToolOwnedFilterKeys; wrong required-item types retain GetValue failures. */
function allowToolOwnedFilterKeys(node) {
    if (node instanceof NativeJsonDomObject) {
        const properties = node.get('properties'), key = properties instanceof NativeJsonDomObject ? properties.get('key') : null;
        if (properties instanceof NativeJsonDomObject && key instanceof NativeJsonDomObject && properties.containsKey('pre') && properties.containsKey('op')) {
            key.set('description', string('Tool-owned condition UUID. Omit for new conditions; preserve a loaded key on update. The Tool generates missing IDs and normalizes UUID formatting.'));
            const required = node.get('required');
            if (required instanceof NativeJsonDomArray) {
                const matches = [];
                for (const item of required)
                    if (item?.getValue('System.String') === 'key')
                        matches.push(item);
                for (const item of matches)
                    required.remove(item);
            }
        }
        for (const child of [...node.values])
            allowToolOwnedFilterKeys(child);
    }
    else if (node instanceof NativeJsonDomArray)
        for (const child of node)
            allowToolOwnedFilterKeys(child);
}
/** Complete BuildInputSchema consumes the original fixed result Schema, never a model-provided schema. */
export function buildCompleteNativeFormReportInputSchema(resultSchemaJson, hashContext) {
    if (resultSchemaJson === null)
        throw new NativeFormReportConfigurationError(`FormReportAgent must configure '${nativeFormReportDefinitionSchemaPath}' as its result Schema.`);
    const definitionSchema = NativeJsonDomNode.parse(resultSchemaJson, undefined, {}, hashContext)?.asObject();
    if (!definitionSchema)
        throw new NativeFormReportConfigurationError(`Form Report Schema '${nativeFormReportDefinitionSchemaPath}' must be a JSON object.`);
    const definitions = definitionSchema.get('$defs')?.deepClone() ?? null;
    const settingsSchema = definitionSchema.get('$defs')?.get('formReportSettings')?.deepClone();
    if (!settingsSchema)
        throw new NativeFormReportConfigurationError(`Form Report Schema '${nativeFormReportDefinitionSchemaPath}' must define $defs.formReportSettings.`);
    const schema = NativeJsonDomNode.parse(String.raw `{
    "type":"object","additionalProperties":false,"required":["name","description","settings"],
    "properties":{
      "name":{"type":"string","minLength":1,"pattern":"\\S","description":"Confirmed Form Report display name."},
      "description":{"type":"string","description":"Confirmed Form Report description. Use an empty string when none was requested."},
      "allowViewDetails":{"type":"boolean","default":true,"description":"Whether clicking a record in the default report view opens its details."},
      "hasCustomViews":{"type":"boolean","default":false,"description":"True when any approved view needs configuration, including sorting, columns, filters, access or type-specific settings on the standard/default view."}
    }
  }`, undefined, {}, hashContext).asObject();
    const properties = schema.get('properties').asObject();
    // Original object initializer inserts settings between description and allowViewDetails.
    properties.insert(2, 'settings', settingsSchema);
    if (definitions !== null)
        schema.set('$defs', definitions);
    allowToolOwnedFilterKeys(schema);
    return schema.toJsonString();
}
