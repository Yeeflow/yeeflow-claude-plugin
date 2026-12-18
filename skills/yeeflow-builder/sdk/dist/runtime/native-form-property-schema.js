import { NativeFormPropertySchemaCore } from '../core/index.js';
import { NativeFormContextSupport } from './native-form-context-support.js';
/** Complete FormPropertySchema, including the original accessor and AgentType LoadAsync overloads. */
export class NativeFormPropertySchema extends NativeFormPropertySchemaCore {
    static async LoadAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken) {
        return await NativeFormContextSupport.LoadSchemaAsync(resourceCatalog, agentTypeOrAccessor, logger, hashContext, cancellationToken);
    }
}
