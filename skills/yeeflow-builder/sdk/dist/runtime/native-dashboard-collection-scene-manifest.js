import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as ObjectNode, NativeJsonDomArray as ArrayNode, NativeJsonDomValue as Value, nativeJsonDomTypes, requiredNativeCollectionSceneProperty, nativeListObject as n } from '../core/index.js';
import { NativeDashboardFormSupport } from './native-dashboard-form-support.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const missing = (message) => { throw new NativeChildRuntimeError('InvalidOperationException', message); };
/** Complete original LoadManifestAsync. Resource reads use the sole catalog and the original dashboard/layout scope. */
export async function loadNativeDashboardCollectionSceneManifest(resourceCatalog, layoutId, primitives, cancellationToken) {
    const indexDocument = await n(resourceCatalog).GetAsync(NativeDashboardFormSupport.LayoutSampleIndexPath, ['dashboard/layout'], cancellationToken);
    const samples = Node.parse(indexDocument?.Content ?? missing('Dashboard layout sample index was not found.'), undefined, {}, primitives.Hash)?.asObject()?.get('samples')?.asArray()
        ?? invalid('Dashboard layout sample index must contain a samples array.');
    let entry = null;
    for (const sample of samples)
        if (sample instanceof ObjectNode && (sample.get('id')?.getValue(nativeJsonDomTypes.string) ?? null) === layoutId) {
            if (entry !== null)
                missing('Sequence contains more than one matching element');
            entry = sample;
        }
    const approved = entry ?? missing(`Dashboard layout '${layoutId ?? ''}' is not in the approved layout catalog.`);
    const raw = approved.get('file')?.getValue(nativeJsonDomTypes.string), name = raw === null || raw === undefined ? null : trimBuilderWhitespace(raw);
    const file = name !== null && name.length > 0 && primitives.GetFileName(name) === name ? name : invalid(`Dashboard layout '${layoutId ?? ''}' has an invalid file name.`);
    const document = await resourceCatalog.GetAsync(`samples/dashboard/layout/${file}`, ['dashboard/layout'], cancellationToken);
    const scene = Node.parse(document?.Content ?? missing(`Dashboard layout sample '${layoutId ?? ''}' was not found.`), undefined, {}, primitives.Hash)?.asObject()?.get('_dependency')?.get('scene')?.asObject()
        ?? missing(`Dashboard layout '${layoutId ?? ''}' does not declare Collection scene metadata.`);
    const titleSlotNvLabel = requiredNativeCollectionSceneProperty(scene, 'titleSlotNvLabel'), businessColumns = scene.get('businessColumns')?.asObject()
        ?? invalid('Collection scene metadata must contain businessColumns.');
    const containerType = requiredNativeCollectionSceneProperty(businessColumns, 'containerType');
    if (containerType !== 'list-columns')
        invalid("Collection scene businessColumns.containerType must be 'list-columns'.");
    const fieldsValue = businessColumns.get('templateFieldIds')?.asArray() ?? invalid('Collection scene businessColumns must declare templateFieldIds.'), templateFields = [];
    for (const value of fieldsValue)
        if (value instanceof Value) {
            const field = value.getValue(nativeJsonDomTypes.string);
            if (field !== null && !isBuilderWhitespace(field))
                templateFields.push(trimBuilderWhitespace(field));
        }
    if (templateFields.length === 0 || new Set(templateFields).size !== templateFields.length)
        invalid('Collection scene businessColumns.templateFieldIds must be non-empty and unique.');
    const actionSlots = [], declaredActions = scene.get('actionSlots');
    if (declaredActions instanceof ArrayNode)
        for (const action of declaredActions)
            if (action instanceof ObjectNode) {
                const key = requiredNativeCollectionSceneProperty(action, 'key'), buttonNvLabel = requiredNativeCollectionSceneProperty(action, 'buttonNvLabel'), operation = requiredNativeCollectionSceneProperty(action, 'operation');
                const mutableValues = action.get('mutable')?.asArray() ?? invalid(`Collection Action slot '${key}' must declare mutable properties.`), mutable = new Set();
                for (const value of mutableValues)
                    if (value instanceof Value)
                        mutable.add(value.getValue(nativeJsonDomTypes.string));
                if (operation !== 'setdatalist-edit' || !mutable.has('listdatas') || actionSlots.some(existing => existing.Key === key || existing.ButtonNvLabel === buttonNvLabel))
                    invalid(`Collection Action slot '${key}' is invalid.`);
                actionSlots.push({ Key: key, ButtonNvLabel: buttonNvLabel, Mutable: mutable });
            }
    return { TitleSlotNvLabel: titleSlotNvLabel, TemplateFieldIds: templateFields, ActionSlots: actionSlots };
}
