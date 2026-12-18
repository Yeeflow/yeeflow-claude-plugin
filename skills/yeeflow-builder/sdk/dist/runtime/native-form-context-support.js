import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode, NativeJsonDomValue, nativeJsonDomTypes, findNativeFormControlLocation, findNativeFormRequiredControl, readNativeFormParentId, nativeListObject as n } from '../core/index.js';
import { readNativeFormContextDefinition, readNativeFormDefinitionForContext } from './native-form-control-query.js';
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
export class NativeFormContextSupport {
    static ReadDefinition = readNativeFormContextDefinition;
    static Read = readNativeFormDefinitionForContext;
    static SaveAsync(bindings, definition, cancellationToken) {
        return bindings.AgentContext.SetDefinitionAsync(bindings.SerializeDefaultNodeToElement(definition), cancellationToken);
    }
    static GetSchemaResource(agentTypeOrAccessor) {
        const agentType = typeof agentTypeOrAccessor === 'string' ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
        switch (agentType) {
            case 'WorkflowFormAgent': return ['schemas/workflow/form/schema.json', ['workflow/form']];
            case 'ListFormAgent': return ['schemas/datalist/form/schema.json', ['datalist/form']];
            case 'PublicFormFormAgent': return ['schemas/datalist/publicform/form/schema.json', ['datalist/publicform/form', 'datalist/form']];
            case 'DashboardAgent': return ['schemas/dashboard/form/schema.json', ['dashboard/form']];
            default: throw new NativeChildRuntimeError('InvalidOperationException', `Agent '${agentType}' is not a supported Form Agent.`);
        }
    }
    static async LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
        const agentType = typeof agentTypeOrAccessor === 'string' ? agentTypeOrAccessor : agentTypeOrAccessor.Current.AgentType;
        const [schemaPath, scopes] = this.GetSchemaResource(agentType);
        n(logger).LogDebug('Loading Form schema. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}', agentType, schemaPath, scopes.join(','));
        const document = await n(resourceCatalog).GetAsync(schemaPath, scopes, cancellationToken);
        if (document === null) {
            n(logger).LogWarning('Form schema was not found. AgentType={AgentType} SchemaPath={SchemaPath} Scopes={Scopes}', agentType, schemaPath, scopes.join(','));
            throw new NativeChildRuntimeError('InvalidOperationException', `Form schema '${schemaPath}' was not found.`);
        }
        n(logger).LogDebug('Loaded Form schema. AgentType={AgentType} SchemaPath={SchemaPath} ContentLength={ContentLength}', agentType, schemaPath, n(document.Content).length);
        return NativeJsonDomNode.parse(document.Content, undefined, {}, hashContext)?.asObject()
            ?? invalidData(`Form schema '${schemaPath}' must contain a JSON object.`);
    }
}
export class NativeFormControlMutationSupport {
    static ReadForm(bindings) { return NativeFormContextSupport.Read(bindings, 'Form', 'mutating controls'); }
    static Find = findNativeFormControlLocation;
    static FindRequired(roots, formRoot, controlId) {
        return findNativeFormRequiredControl(roots, formRoot, controlId);
    }
    static ParentId = readNativeFormParentId;
    static ReadId(control, description) {
        const value = n(control).get('id');
        if (value instanceof NativeJsonDomValue) {
            const id = value.tryGetValue(nativeJsonDomTypes.string);
            if (id.success && typeof id.value === 'string' && !isBuilderWhitespace(id.value))
                return id.value;
        }
        return description;
    }
    static SaveAsync = NativeFormContextSupport.SaveAsync;
}
