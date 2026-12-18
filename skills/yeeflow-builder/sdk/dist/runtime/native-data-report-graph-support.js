import { nativeListObject as n } from '../core/index.js';
/** Entire original three async entry points; the complete Core owns every graph decision. */
export class NativeDataReportGraphSupport {
    Core;
    Schemas;
    constructor(Core, Schemas) {
        this.Core = Core;
        this.Schemas = Schemas;
    }
    async PrepareGraphAsync(resource, resourceCatalog, cancellationToken, sourceConditionFields, throughNodeId = null) {
        const schemas = await this.Schemas.LoadAsync(resourceCatalog, cancellationToken);
        return this.Core.PrepareGraph(resource, schemas, sourceConditionFields, throughNodeId);
    }
    async ValidateAndResolveOutputAsync(resource, resourceCatalog, cancellationToken, sourceConditionFields = null) {
        return n(await this.ValidateAndResolveGraphAsync(resource, resourceCatalog, cancellationToken, sourceConditionFields)).OutputFields;
    }
    async ValidateAndResolveGraphAsync(resource, resourceCatalog, cancellationToken, sourceConditionFields = null) {
        const schemas = await this.Schemas.LoadAsync(resourceCatalog, cancellationToken);
        return this.Core.ValidateAndResolveGraph(resource, schemas, sourceConditionFields);
    }
}
