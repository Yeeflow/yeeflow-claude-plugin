import { nativeListObject as n } from './native-definition-projection.js';
/** Complete original Equivalent/Normalize. Sorting and hashing remain owning Core business. */
export class NativeListObjectEquivalence {
    Integrity;
    Primitives;
    constructor(Integrity, Primitives) {
        this.Integrity = Integrity;
        this.Primitives = Primitives;
    }
    Normalize(value) {
        const fields = this.Primitives.AsFieldDefinitionEnumerable(value);
        if (fields === null)
            return value;
        // Source OrderBy buffers first, computes each FieldId key once, then performs stable ordinal sorting (null first).
        const buffered = [...fields], ordered = buffered.map((field, index) => ({ field, key: n(field).FieldId, index }));
        ordered.sort((left, right) => left.key === right.key ? left.index - right.index : left.key === null ? -1 : right.key === null ? 1 : left.key < right.key ? -1 : 1);
        return this.Primitives.CreateFieldDefinitionArray(ordered.map(item => item.field));
    }
    Equivalent(left, right) {
        return this.Integrity.Hash(this.Primitives.SerializeContextRuntimeObjectToElement(this.Normalize(left)))
            === this.Integrity.Hash(this.Primitives.SerializeContextRuntimeObjectToElement(this.Normalize(right)));
    }
}
