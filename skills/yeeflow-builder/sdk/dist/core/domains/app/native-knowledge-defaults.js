import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export { prepareKnowledgeDefinition } from './knowledge-definition.js';
/** Complete Source AppKnowledgeDefaults; only the immutable execution snapshot is authoritative. */
export class NativeAppKnowledgeDefaults {
    Query;
    static SchemaPath = 'schemas/app/knowledge/schema.json';
    static IconSource = NativeAppKnowledgeDefaults.SchemaPath + '#/properties/IconUrl/default';
    constructor(Query) {
        this.Query = Query;
    }
    ReadIconUrl(snapshot) {
        const resource = this.Query.SingleOrDefault(n(snapshot).Resources, item => n(item).RelativePath === NativeAppKnowledgeDefaults.SchemaPath)
            ?? (() => { throw new NativeChildRuntimeError('AIBuilderConfigurationException', 'Knowledge Schema is missing from the execution snapshot.', 'AI_CONFIGURATION_INVALID'); })();
        const document = new NativeJsonElement(resource.Content), properties = document.tryGetProperty('properties');
        const icon = properties === undefined ? undefined : properties.tryGetProperty('IconUrl');
        const value = icon === undefined ? undefined : icon.tryGetProperty('default');
        if (properties === undefined || icon === undefined || value === undefined || value.valueKind !== 'String' || isBuilderWhitespace(value.getString() ?? ''))
            throw new NativeChildRuntimeError('AIBuilderConfigurationException', 'Knowledge Schema in the execution snapshot must provide an IconUrl default.', 'AI_CONFIGURATION_INVALID');
        return value.getString();
    }
}
