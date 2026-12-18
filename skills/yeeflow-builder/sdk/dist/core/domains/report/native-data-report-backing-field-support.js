import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, singleNativeListSequence as single } from '../list/native-definition-projection.js';
import { createNativeDataListFieldName, getNextNativeDataListFieldIndex } from '../list/native-field-identity.js';
const argument = (message) => { throw new NativeChildRuntimeError('ArgumentException', message); };
/** Every original DataReportBackingFieldSupport member, over the sole full graph output and DataList records. */
export class NativeDataReportBackingFieldSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    TitleOutput(output) {
        for (const field of source(output))
            if (n(field).ControlType === 'input')
                return field;
        return null;
    }
    FieldType(controlType) {
        switch (controlType) {
            case 'input_number':
            case 'currency':
            case 'percent': return 'Decimal';
            case 'datepicker':
            case 'datetime':
            case 'time': return 'Datetime';
            case 'switch':
            case 'boolean': return 'Bit';
            case 'metadata': return 'Bigint';
            default: return 'Text';
        }
    }
    Validate(fields, output, isCreate) {
        const p = this.Primitives, title = p.SingleOrDefault(fields, field => n(field).FieldName === 'Title') ?? argument('Data Report backing fields must include Title.');
        const separateTitle = title.InternalName === 'RequestTitle', ids = select(output, field => n(field).Id);
        function* combined() { yield* ids; if (separateTitle)
            yield 'RequestTitle'; }
        const expected = [...p.OrderOrdinal(combined())];
        if (!p.SequenceEqualOrdinal(expected, p.OrderOrdinal(select(fields, field => n(field).InternalName))))
            argument('Data Report output fields do not match the backing List fields.');
        if (!title.IsSystem || title.Type !== 'input' || title.FieldType !== 'Text')
            argument('Data Report Title must be a system single-line text field.');
        if (isCreate && title.InternalName !== (this.TitleOutput(output)?.Id ?? 'RequestTitle'))
            argument('Data Report Title must bind to the first single-line output, or remain separate when none exists.');
        const allocated = [{ FieldType: 'Text', FieldIndex: 0, IsSystem: true, FieldName: 'Title' }];
        for (const column of source(output)) {
            const field = n(single(fields, field => n(field).InternalName === n(column).Id)), fieldType = this.FieldType(n(column).ControlType);
            if (field.Type !== n(column).ControlType || field.FieldType !== fieldType || field.DisplayName !== n(column).Name)
                argument(`Data Report backing field '${n(column).Id ?? ''}' has a different name or type from its graph output.`);
            if (!isCreate || field.FieldName === 'Title')
                continue;
            const index = getNextNativeDataListFieldIndex(allocated, fieldType), name = createNativeDataListFieldName(fieldType, index);
            if (field.FieldName !== name || field.FieldIndex !== index || field.IsSystem)
                argument(`Data Report backing field '${n(column).Id ?? ''}' must bind to '${name}' in graph output order.`);
            allocated.push({ FieldType: fieldType, FieldIndex: index, IsSystem: false, FieldName: name });
        }
    }
}
