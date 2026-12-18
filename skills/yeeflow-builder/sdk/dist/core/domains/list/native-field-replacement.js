import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { NativeDataListDeletionKind, nativeDataListDeletionTargetEquals } from './native-deletion-contracts.js';
import { nativeListObject as n, filterNativeListSequence, anyNativeListSequence } from './native-definition-projection.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Complete original replacement approval contract checks, independent of allocation and writes. */
export function validateNativeListFieldReplacementPlan(baseline, targets, additionalChanges, replacements) {
    const values = n(replacements);
    if (values.length === 0)
        return;
    if (n(additionalChanges).length === 0 || values.length > n(targets).length || values.some(value => value === null)
        || new Set(values.map(value => n(value).OldFieldId)).size !== values.length
        || new Set(values.map(value => { const name = n(value).NewInternalName; return name === null ? null : ordinalIgnoreCaseKey(name); })).size !== values.length)
        invalid('Field replacements require unique old/new identities and approved additional changes.');
    for (const value of values) {
        const replacement = n(value);
        if (!anyNativeListSequence(targets, target => nativeDataListDeletionTargetEquals(target, { Kind: NativeDataListDeletionKind.Field, Id: replacement.OldFieldId }))
            || isBuilderWhitespace(replacement.NewInternalName ?? '')
            || anyNativeListSequence(n(baseline).Fields, field => { const name = n(field).InternalName; return name === null ? replacement.NewInternalName === null : replacement.NewInternalName !== null && ordinalIgnoreCaseKey(name) === ordinalIgnoreCaseKey(replacement.NewInternalName); })
            || replacement.FormulaRulePaths === null || new Set(replacement.FormulaRulePaths).size !== replacement.FormulaRulePaths.length
            || replacement.FormulaRulePaths.some(path => path !== 'calculated' && path !== 'prefix.variable' && path !== 'suffix.variable'))
            invalid('A replacement must identify an explicitly deleted field, a new InternalName and supported formula paths.');
    }
}
/** Complete original readiness check; missing fields/formulas return false, reused or ambiguous identities throw. */
export function isNativeListFieldReplacementReady(baseline, candidate, plan) {
    for (const value of n(plan).FieldReplacements ?? []) {
        const mapping = n(value), matches = [...filterNativeListSequence(n(candidate).Fields, field => n(field).InternalName === mapping.NewInternalName)];
        if (matches.length === 0)
            return false;
        if (matches.length !== 1 || anyNativeListSequence(n(baseline).Fields, field => n(field).FieldId === n(matches[0]).FieldId))
            invalid('The replacement must be a uniquely allocated new field.');
        for (const path of n(mapping.FormulaRulePaths)) {
            let expression = n(matches[0]).Rules;
            for (const part of n(path).split('.')) {
                if (expression.valueKind !== 'Object')
                    return false;
                const next = expression.tryGetProperty(part);
                if (next === undefined)
                    return false;
                expression = next;
            }
            if (expression.valueKind !== 'Array' || expression.getArrayLength() === 0)
                return false;
        }
    }
    return true;
}
