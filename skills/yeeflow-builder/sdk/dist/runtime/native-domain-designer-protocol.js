import { NativeJsonValueError } from '../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../contracts/text.js';
import { nativeJsonElementDeepEquals, nativeListObject as n } from '../core/index.js';
import { NativeDataReportDesignerBaseline } from './native-data-report-designer-baseline.js';
/** Full original DomainDesignerProtocol; its already sole Address record is reused rather than redeclared. */
export class NativeDomainDesignerProtocol {
    Baseline;
    Primitives;
    constructor(Baseline, Primitives) {
        this.Baseline = Baseline;
        this.Primitives = Primitives;
    }
    static Json(value, serializer) { return serializer.SerializeStorageToElement(value); }
    ValidateResult(kind, call, result) {
        try {
            this.ValidateResultCore(kind, call, result);
        }
        catch (error) {
            const families = ['KeyNotFoundException', 'InvalidOperationException', 'FormatException', 'OverflowException'];
            if (!(error instanceof NativeJsonValueError && families.includes(error.exceptionType))
                && !(error instanceof NativeChildRuntimeError && families.includes(error.exceptionType))
                && !families.some(family => this.Primitives.ExceptionIs(error, family)))
                throw error;
            throw new NativeChildRuntimeError('AIBuilderValidationException', 'INVALID_STRUCTURE: Malformed domain Designer response.', 'AI_INVALID_REQUEST');
        }
    }
    ValidateResultCore(kind, call, result) {
        if (n(call).ToolName === 'applyDesignerChanges') {
            const changes = call.Arguments.getProperty('changes');
            this.Require(changes.getArrayLength() === 1, 'Exactly one whole-draft replacement is required.');
            const expected = this.Primitives.ElementAt(changes, 0).getProperty('target');
            this.ValidateAddress(expected, kind);
            this.Require(result.getProperty('deleted').getArrayLength() === 0, 'Whole-draft editing cannot delete its owner.');
            const changed = result.getProperty('changed'), dirty = result.getProperty('isDirty').getBoolean();
            this.Require(changed.getArrayLength() === (dirty ? 1 : 0), 'Unexpected changed target count.');
            if (dirty)
                this.Require(nativeJsonElementDeepEquals(expected, this.Primitives.ElementAt(changed, 0)), 'Applied target does not match the invocation.');
            return;
        }
        const data = result.getProperty('data'), items = data.getProperty('items');
        if (call.ToolName === 'readDesignerObjects' && call.Arguments.getProperty('targets').getArrayLength() === 0)
            this.Require(items.getArrayLength() === 1, 'The draft directory must contain its owner.');
        for (const item of items.enumerateArray()) {
            if (!item.getProperty('ok').getBoolean())
                continue;
            const target = item.getProperty('target'), detail = item.getProperty('detail').getString();
            if (kind === 'form' && call.ToolName === 'readDesignerObjects' && detail === 'self' && target.getProperty('kind').getString() === 'control') {
                const self = item.getProperty('self'), id = self.tryGetProperty('id');
                this.Require(id !== undefined && nativeJsonElementDeepEquals(id, target.getProperty('id')), 'Control self.id must match the requested control ID.');
                this.Require(self.tryGetProperty('children') === undefined, 'Control self must omit children.');
                continue;
            }
            this.ValidateAddress(target, kind);
            const payload = item.getProperty(detail);
            if (kind === 'dataReport' && (detail === 'self' || detail === 'subtree') && this.Baseline.IsResource(payload))
                this.Baseline.ReadResource(payload, target.getProperty('id').getString());
            else if (detail === 'subtree') {
                let valid;
                if (kind === 'form')
                    valid = payload.tryGetProperty('children')?.valueKind === 'Array';
                else
                    valid = payload.tryGetProperty('datareport')?.valueKind === 'Object' && payload.tryGetProperty('listInfo')?.valueKind === 'Object';
                this.Require(valid, 'subtree must be the complete native definition, without a definition/revision wrapper.');
            }
        }
    }
    ValidateAddress(address, kind) {
        let valid = address.valueKind === 'Object';
        if (valid) {
            let count = 0;
            for (const _property of address.enumerateObject())
                count++;
            const actualKind = count === 2 ? address.tryGetProperty('kind') : undefined;
            if (actualKind?.valueKind !== 'String' || actualKind.getString() !== kind)
                valid = false;
            else {
                const id = address.tryGetProperty('id');
                valid = id?.valueKind === 'String' && !isBuilderWhitespace(id.getString() ?? '');
            }
        }
        this.Require(valid, 'Invalid domain draft address.');
    }
    Require(condition, message) { if (!condition)
        throw new NativeChildRuntimeError('AIBuilderValidationException', 'INVALID_STRUCTURE: ' + message, 'AI_INVALID_REQUEST'); }
}
