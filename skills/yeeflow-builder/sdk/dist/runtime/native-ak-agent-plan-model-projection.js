import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types, nativeListObject as n, nativeListEnumerable as sequence } from '../core/index.js';
/** Full original AkAgentPlanModelProjection; ToArray conversion remains interleaved with each Select. */
export class NativeAkAgentPlanModelProjection {
    Primitives;
    static ModelJson = { propertyNamingPolicy: 'none', propertyNameCaseInsensitive: false,
        numberHandling: 0, defaultIgnoreCondition: 'never', encoder: 'unsafe-relaxed', maxDepth: 0, unmappedMemberHandling: 'skip' };
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Project(messages, requirements) {
        const result = [];
        for (const message of sequence(messages)) {
            if (!this.Primitives.IsUserRole(message)) {
                result.push(message);
                continue;
            }
            let changed = false;
            const contents = [];
            for (const content of sequence(this.Primitives.Contents(message))) {
                const text = this.Primitives.AsTextContent(content);
                if (text === null) {
                    contents.push(content);
                    continue;
                }
                try {
                    const input = Node.parse(this.Primitives.Text(text), undefined, {}, this.Primitives.HashContext);
                    if (!(input instanceof Obj) || (input.get('revisionId')?.toString() ?? null) !== n(requirements).RevisionId
                        || (input.get('nodeId')?.toString() ?? null) !== requirements.NodeId) {
                        contents.push(content);
                        continue;
                    }
                    const value = input.get('instructions');
                    if (!(value instanceof Value)) {
                        contents.push(content);
                        continue;
                    }
                    const raw = value.tryGetValue(Types.string);
                    if (!raw.success || raw.value === null) {
                        contents.push(content);
                        continue;
                    }
                    const instructions = Node.parse(raw.value, undefined, {}, this.Primitives.HashContext);
                    if (!(instructions instanceof Obj)) {
                        contents.push(content);
                        continue;
                    }
                    const declared = instructions.get('declaredNodes');
                    if (declared instanceof Arr) {
                        const root = instructions.get('rootNode');
                        if (root instanceof Obj)
                            for (const node of declared)
                                if (Node.deepEquals(node, root)) {
                                    instructions.remove('rootNode');
                                    break;
                                }
                    }
                    input.set('instructions', instructions);
                    changed = true;
                    contents.push(this.Primitives.NewTextContent(input.toJsonString(NativeAkAgentPlanModelProjection.ModelJson)));
                }
                catch (error) {
                    if (!this.Primitives.IsJsonException(error))
                        throw error;
                    contents.push(content);
                }
            }
            if (!changed)
                result.push(message);
            else {
                const projected = this.Primitives.CloneMessage(message);
                this.Primitives.SetContents(projected, contents);
                result.push(projected);
            }
        }
        return result;
    }
}
