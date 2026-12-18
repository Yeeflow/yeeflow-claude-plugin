import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDataReportGraphSchema, nativeDataReportGraphSchemaBase, nativeDataReportGraphComponentFiles, NativeJsonDomNode as Node, NativeJsonDomObject as Obj, nativeJsonDomTypes as Types, nativeListObject as n } from '../core/index.js';
/** Complete original LoadAsync, retaining registry mutation, resource authorization and all parse/error ordering. */
export class NativeDataReportGraphSchemaLoader {
    Primitives;
    CorePrimitives;
    constructor(Primitives, CorePrimitives) {
        this.Primitives = Primitives;
        this.CorePrimitives = CorePrimitives;
    }
    async LoadAsync(resourceCatalog, cancellationToken) {
        const p = this.Primitives, registry = p.NewSchemaRegistry(), components = p.NewOrdinalComponents();
        const load = async (relative, scopes) => {
            const path = 'schemas/' + relative;
            const document = await n(resourceCatalog).GetAsync(path, scopes, cancellationToken) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Required Data Report Schema '${path}' is unavailable.`); })();
            const content = Node.parse(document.Content, undefined, {}, p.HashContext) ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', `Data Report Schema '${path}' is empty.`); })();
            const uri = p.NewUri(nativeDataReportGraphSchemaBase + relative);
            if (content instanceof Obj && content.get('$id') === null)
                content.set('$id', Node.convertFromValue(p.AbsoluteUri(uri), Types.string));
            NativeDataReportGraphSchema.RemoveAuthoringAnnotations(content);
            const loaded = p.FromText(content.toJsonString(), { SchemaRegistry: registry });
            p.Register(registry, uri, loaded);
            return loaded;
        };
        for (const [stencil, file] of nativeDataReportGraphComponentFiles)
            p.AddComponent(components, stencil, await load(`datareport/components/${file}.schema.json`, ['datareport']));
        await load('data-filter/schema.json', ['data-filter']);
        return new NativeDataReportGraphSchema(await load('datareport/resource.schema.json', ['datareport']), components, this.CorePrimitives);
    }
}
