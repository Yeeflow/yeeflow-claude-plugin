import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { nativeDataListFieldRulesAreEmpty, validateNativeDataListFieldRulesDocument } from '../core/index.js';
/** Complete original Catalog-driven ValidateAsync, including the pre-resource empty-object return. */
export async function validateNativeDataListFieldRulesAsync(resourceCatalog, type, rules, cancellationToken, sampleRules = null, allowFormulaValues = false, baselineRules = null, hashContext) {
    if (nativeDataListFieldRulesAreEmpty(rules))
        return;
    if (resourceCatalog === null)
        throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.');
    const document = await resourceCatalog.GetAsync(`schemas/datalist/field/${type ?? ''}/schema.json`, ['datalist/field'], cancellationToken);
    if (document === null)
        throw new NativeChildRuntimeError('InvalidOperationException', `Schema for Data List field Type '${type ?? ''}' is unavailable.`);
    validateNativeDataListFieldRulesDocument(type, rules, document.Content, document.RelativePath, sampleRules, allowFormulaValues, baselineRules, hashContext);
}
