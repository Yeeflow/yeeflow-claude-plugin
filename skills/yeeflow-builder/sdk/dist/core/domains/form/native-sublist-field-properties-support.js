import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { visitNativeControlToolTree } from './native-control-tool-support.js';
import { throwNativeSublistArgument } from './native-sublist-configuration.js';
export class NativeSublistFieldPropertiesSupport {
    static IsTableCopy(sublist, child) {
        let found = false;
        for (const columns of n(sublist).get('children')?.asArray() ?? [])
            if (columns instanceof Obj && columns.get('type')?.getValue(nativeJsonDomTypes.string) === 'list-columns')
                visitNativeControlToolTree(columns, 0, candidate => { found = (found || candidate === child); });
        return found;
    }
    static ValidateLookupMappings(sublist, editor) {
        if (n(editor).get('type')?.getValue(nativeJsonDomTypes.string) !== 'lookup')
            return;
        const mappings = editor.get('attrs')?.get('addition');
        if (!(mappings instanceof Arr))
            return;
        const fields = new Set();
        for (const item of n(n(n(sublist).get('attrs')).get('list-fields')).asArray())
            if (item instanceof Obj)
                fields.add(n(item.get('id')).getValue(nativeJsonDomTypes.string));
        for (const mapping of mappings) {
            if (!(mapping instanceof Obj))
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const source = mapping.get('FieldName');
            if (!(source instanceof Val))
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const sourceName = source.tryGetValue(nativeJsonDomTypes.string);
            if (!sourceName.success || isBuilderWhitespace(sourceName.value ?? ''))
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const show = mapping.get('IsShow');
            if (!(show instanceof Val) || !show.tryGetValue(nativeJsonDomTypes.boolean).success)
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const target = mapping.get('RelationName');
            if (!(target instanceof Val))
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const targetId = target.tryGetValue(nativeJsonDomTypes.string);
            if (!targetId.success)
                throwNativeSublistArgument('Lookup addition requires FieldName (source field), IsShow (boolean), and RelationName (target field ID).');
            const value = targetId.value;
            if (value !== null && value.length !== 0 && !fields.has(value))
                throwNativeSublistArgument(`Lookup addition target '${value}' is not a field in the current Sublist. Use its target listref field ID, not the source field ID or label.`);
        }
    }
}
