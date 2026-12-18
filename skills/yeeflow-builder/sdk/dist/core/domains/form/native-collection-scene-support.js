import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeJsonDictionary } from '../../native-json-serializer.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
const ordinal = (left, right) => left < right ? -1 : left > right ? 1 : 0;
const textNode = (value, owner) => Val.create(value, nativeJsonDomTypes.string, undefined, owner.hashContext);
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
/** Entire original CollectionSceneToolSupport; every traversal retains its own Source snapshot/liveness rules. */
export class NativeCollectionSceneToolSupport {
    static GetPrimaryCollection(root, primaryCollectionId) {
        if (n(root).get('type')?.getValue(nativeJsonDomTypes.string) === 'collection')
            return n(root);
        const collections = [];
        this.Collect(root, collections);
        if (primaryCollectionId !== null && !isBuilderWhitespace(primaryCollectionId)) {
            let identified = null;
            for (const item of collections)
                if ((item.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === primaryCollectionId) {
                    if (identified !== null)
                        throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                    identified = item;
                }
            if (identified !== null)
                return identified;
            return invalidData(`Collection scene does not contain primary Collection '${primaryCollectionId}'.`);
        }
        return collections.length === 1 ? collections[0] : invalidData('Collection scene must contain exactly one primary Collection.');
    }
    static FindDynamicFields(root) {
        const fields = new Set();
        this.Visit(root, item => {
            const value = item.get('attrs')?.get('obj-f')?.getValue(nativeJsonDomTypes.string);
            if (value !== null && value !== undefined) {
                const field = trimBuilderWhitespace(value);
                if (field.length > 0)
                    fields.add(field);
            }
        });
        return [...fields].sort(ordinal);
    }
    static FindTemplateVariables(root) {
        const variables = new Set();
        this.Visit(root, item => {
            const id = this.ReadString(item.get('id'));
            if (id !== null && id.length > 0 && id.startsWith('__'))
                variables.add(id);
            const binding = this.ReadString(item.get('binding'));
            if (binding !== null && binding.length > 0 && binding.startsWith('__'))
                variables.add(binding);
        });
        return [...variables].sort(ordinal);
    }
    static ReadString(value) {
        if (!(value instanceof Val))
            return null;
        const text = value.tryGetValue(nativeJsonDomTypes.string);
        return text.success && text.value !== null ? trimBuilderWhitespace(text.value) : null;
    }
    static ClearSampleActionBindings(root, primaryCollection, removeActionButtons = false) {
        const attrs = n(primaryCollection).get('attrs');
        if (!(attrs instanceof Obj))
            invalidData('Primary Collection must contain attrs.');
        attrs.set('actions', new Arr(undefined, undefined, attrs.hashContext));
        // Source materializes the whole physical scene before the first child-attrs mutation.
        for (const item of this.SnapshotNodes(root)) {
            const childAttrs = item.get('attrs');
            if (childAttrs instanceof Obj) {
                childAttrs.remove('control_action');
                childAttrs.remove('action-type');
            }
        }
        if (removeActionButtons)
            this.RemoveActionButtons(root);
    }
    static RemoveActionButtons(node) {
        if (node instanceof Obj) {
            const children = node.get('children');
            if (!(children instanceof Arr))
                return;
            for (let index = children.count - 1; index >= 0; index--) {
                const child = children.getAt(index);
                if (child instanceof Obj && this.ReadString(child.get('type')) === 'action_button') {
                    children.removeAt(index);
                    continue;
                }
                this.RemoveActionButtons(child);
            }
        }
        else if (node instanceof Arr)
            for (let index = node.count - 1; index >= 0; index--)
                this.RemoveActionButtons(node.getAt(index));
    }
    static ReplaceExactStrings(root, replacements) {
        const count = { Value: 0 };
        this.Replace(root, replacements, count);
        return count.Value;
    }
    static ReplaceDataListBindings(root, list) {
        this.Visit(root, item => {
            const attrs = item.get('attrs');
            if (!(attrs instanceof Obj))
                return;
            const data = attrs.get('data');
            if (data instanceof Obj && data.get('list') instanceof Obj)
                data.set('list', n(list).deepClone());
        });
    }
    static FindRequiredNode(root, nvLabel, type) {
        const matches = this.FindNodes(root, nvLabel, type);
        return matches.length === 1 ? matches[0] : invalidData(`Collection scene must contain exactly one '${type ?? ''}' node with nv_label '${nvLabel ?? ''}', but found ${matches.length}.`);
    }
    static FindNodes(root, nvLabel, type) {
        const matches = [];
        this.Visit(root, item => {
            if ((item.get('nv_label')?.getValue(nativeJsonDomTypes.string) ?? null) === nvLabel
                && (item.get('type')?.getValue(nativeJsonDomTypes.string) ?? null) === type)
                matches.push(item);
        });
        return matches;
    }
    /** Only the actual Guid.NewGuid().ToString producer is bound; this scene's preserve/rebind algorithm remains here. */
    static RegenerateSceneIds(root, newGuidString) {
        const replacements = new NativeJsonDictionary({ kind: 'string' });
        this.Regenerate(root, replacements, newGuidString);
        this.Replace(root, replacements, { Value: 0 }, true);
    }
    static Collect(node, collections) {
        if (node instanceof Obj) {
            const type = node.get('type'), value = type instanceof Val ? type.tryGetValue(nativeJsonDomTypes.string) : null;
            if (value?.success && value.value === 'collection')
                collections.push(node);
            for (const value of node.values)
                this.Collect(value, collections);
        }
        else if (node instanceof Arr)
            for (const item of node)
                this.Collect(item, collections);
    }
    static Visit(node, visit) {
        if (node instanceof Obj) {
            visit(node);
            // Object children are snapshotted after the visitor; arrays retain their live Source enumeration.
            for (const value of [...node.values])
                this.Visit(value, visit);
        }
        else if (node instanceof Arr)
            for (const item of node)
                this.Visit(item, visit);
    }
    static SnapshotNodes(root) {
        const nodes = [];
        this.CollectNodes(root, nodes);
        return nodes;
    }
    static CollectNodes(node, nodes) {
        if (node instanceof Obj) {
            nodes.push(node);
            for (const value of [...node.values])
                this.CollectNodes(value, nodes);
        }
        else if (node instanceof Arr)
            for (const item of node.toArray())
                this.CollectNodes(item, nodes);
    }
    static Replace(node, replacements, count, preserveControlMetadata = false) {
        if (node instanceof Obj) {
            for (const name of [...node.keys]) {
                const value = node.get(name);
                if (preserveControlMetadata && ['type', 'nv_label', 'label', 'title'].includes(name) && value instanceof Val)
                    continue;
                const text = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
                // CLR string dictionary values can be null, so undefined alone means a missing key in this typed view.
                const replacement = text?.success && text.value !== null ? n(replacements).get(text.value) : undefined;
                if (replacement !== undefined) {
                    node.set(name, textNode(replacement, node));
                    count.Value = (count.Value + 1) | 0;
                }
                else
                    this.Replace(value, replacements, count, preserveControlMetadata);
            }
        }
        else if (node instanceof Arr) {
            for (let index = 0; index < node.count; index++) {
                const value = node.getAt(index), text = value instanceof Val ? value.tryGetValue(nativeJsonDomTypes.string) : null;
                const replacement = text?.success && text.value !== null ? n(replacements).get(text.value) : undefined;
                if (replacement !== undefined) {
                    node.setAt(index, textNode(replacement, node));
                    count.Value = (count.Value + 1) | 0;
                }
                else
                    this.Replace(value, replacements, count, preserveControlMetadata);
            }
        }
    }
    static Regenerate(node, replacements, newGuidString) {
        if (node instanceof Obj) {
            const id = this.ReadString(node.get('id'));
            if (id !== null && id.length > 0 && !node.containsKey('exprType') && !id.startsWith('__')) {
                const generated = this.NewGuid(newGuidString);
                replacements.set(id, generated);
                node.set('id', textNode(generated, node));
            }
            const mapkey = this.ReadString(node.get('mapkey'));
            if (mapkey !== null && mapkey.length > 0)
                node.set('mapkey', textNode(this.NewGuid(newGuidString), node));
            for (const value of [...node.values])
                this.Regenerate(value, replacements, newGuidString);
        }
        else if (node instanceof Arr)
            for (const item of node)
                this.Regenerate(item, replacements, newGuidString);
    }
    static NewGuid(producer) {
        if (typeof producer !== 'function')
            throw new NativeChildRuntimeError('AIBuilderConfigurationException', 'The original Guid.NewGuid().ToString() producer is required.', 'AI_CONFIGURATION_INVALID');
        return producer();
    }
}
