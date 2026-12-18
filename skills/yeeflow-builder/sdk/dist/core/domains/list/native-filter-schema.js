import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { NativeJsonDocument } from '../../native-json-element.js';
import { ProtocolError, requireValue } from '../../../contracts/values.js';
const validators = new WeakMap();
export function compiledNativeFilterValidation(value) {
    return validators.get(value);
}
/** Retain original schema/value text through the existing public raw evaluator. Full matcher/dialect parity remains shared OPEN work. */
export function compileNativeFilterOutputSchema(schemaText) {
    const compiler = compileNativeJsonSchemaRaw(schemaText, { assertFormats: false });
    const validateJson = (valueText) => {
        const document = new NativeJsonDocument(compiler.evaluateListJson(valueText));
        try {
            const valid = document.rootElement.getProperty('valid').valueKind;
            requireValue(valid === 'True' || valid === 'False', 'InvalidSchemaEvaluation', 'valid');
            if (valid === 'False')
                throw new ProtocolError('FilterSchemaInvalid', '/filter');
        }
        finally {
            document.dispose();
        }
    };
    const validator = { validateJson };
    validators.set(validator, validateJson);
    return validator;
}
