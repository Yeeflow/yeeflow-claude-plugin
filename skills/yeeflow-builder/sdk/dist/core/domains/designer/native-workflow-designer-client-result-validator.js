import { NativeJsonValueError } from '../../../contracts/provider-json.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
const boolean = (value) => value.valueKind === 'True' || value.valueKind === 'False';
const Require = (condition, message) => { if (!condition)
    throw new NativeChildRuntimeError('AIBuilderValidationException', 'INVALID_ARGUMENT: ' + message, 'AI_INVALID_REQUEST'); };
function properties(value, names) { for (const property of value.enumerateObject())
    if (!names.includes(property.name)) {
        Require(false, 'Unexpected response property.');
        break;
    } }
function text(target, name) { const value = target.tryGetProperty(name); Require(value?.valueKind === 'String' && !isBuilderWhitespace(value.getString() ?? ''), `${name} must be a nonempty string.`); }
function array(value, name) { Require(value.tryGetProperty(name)?.valueKind === 'Array', `${name} must be an array.`); }
export class NativeDesignerClientResultValidator {
    primitives;
    constructor(primitives) {
        this.primitives = primitives;
    }
    Validate(operation, result) {
        try {
            this.ValidateCore(operation, result);
        }
        catch (error) {
            const families = ['KeyNotFoundException', 'InvalidOperationException', 'FormatException'];
            if (!(error instanceof NativeJsonValueError && families.includes(error.exceptionType)) && !(error instanceof NativeChildRuntimeError && families.includes(error.exceptionType)) && !families.some(family => this.primitives.ExceptionIs(error, family)))
                throw error;
            throw new NativeChildRuntimeError('AIBuilderValidationException', 'INVALID_STRUCTURE: Malformed Designer response.', 'AI_INVALID_REQUEST');
        }
    }
    ValidateCore(operation, result) {
        Require(result.valueKind === 'Object', 'Result must be an object.');
        Require(this.primitives.GetUtf8ByteCount(result) <= 512 * 1024, 'Result exceeds the client contract budget.');
        const ok = result.tryGetProperty('ok');
        Require(ok !== undefined && boolean(ok), 'Result must contain boolean ok.');
        if (!ok.getBoolean()) {
            properties(result, ['ok', 'code', 'message', 'details', 'changeIndex']);
            this.ValidateError(result);
            return;
        }
        if (operation === 'applyDesignerChanges') {
            properties(result, ['ok', 'revision', 'changed', 'deleted', 'warnings', 'isDirty']);
            text(result, 'revision');
            array(result, 'changed');
            array(result, 'deleted');
            array(result, 'warnings');
            for (const target of result.getProperty('changed').enumerateArray())
                this.ValidateTarget(target);
            for (const target of result.getProperty('deleted').enumerateArray())
                this.ValidateTarget(target);
            let objects = true;
            for (const warning of result.getProperty('warnings').enumerateArray())
                if (warning.valueKind !== 'Object') {
                    objects = false;
                    break;
                }
            Require(objects, 'Warnings must be objects.');
            const dirty = result.tryGetProperty('isDirty');
            Require(dirty !== undefined && boolean(dirty), 'Apply result must contain boolean isDirty.');
            Require(dirty.getBoolean() || result.getProperty('changed').getArrayLength() === 0 && result.getProperty('deleted').getArrayLength() === 0, 'A no-op cannot report changed/deleted objects.');
            return;
        }
        const data = result.tryGetProperty('data');
        Require(data?.valueKind === 'Object', 'Read/search result must contain data.');
        properties(result, ['ok', 'data']);
        properties(data, ['items', 'isComplete', 'hasMore', 'cursor']);
        array(data, 'items');
        Require(data.getProperty('items').getArrayLength() <= 100, 'At most 100 items are allowed per page.');
        const complete = data.tryGetProperty('isComplete');
        Require(complete !== undefined && boolean(complete), 'data.isComplete must be boolean.');
        const more = data.tryGetProperty('hasMore');
        Require(more !== undefined && boolean(more), 'data.hasMore must be boolean.');
        Require(!complete.getBoolean() || !more.getBoolean(), 'A complete result cannot have more pages.');
        const cursor = data.tryGetProperty('cursor');
        Require(cursor !== undefined && (more.getBoolean() ? cursor.valueKind === 'String' && !isBuilderWhitespace(cursor.getString() ?? '') : cursor.valueKind === 'Null'), 'data.cursor must match pagination state.');
        let revision = null;
        for (const item of data.getProperty('items').enumerateArray()) {
            Require(item.valueKind === 'Object' && item.tryGetProperty('target') !== undefined, 'Each item must identify its target.');
            const itemOk = item.tryGetProperty('ok');
            Require(itemOk !== undefined && boolean(itemOk), 'Each item must contain boolean ok.');
            if (itemOk.getBoolean()) {
                this.ValidateTarget(item.getProperty('target'));
                text(item, 'revision');
                const itemRevision = item.getProperty('revision').getString();
                Require(revision === null || revision === itemRevision, 'All items must belong to the same draft revision.');
                revision = itemRevision;
                const detail = item.tryGetProperty('detail');
                Require(detail?.valueKind === 'String' && ['summary', 'self', 'subtree'].includes(detail.getString()), 'Each successful item must specify detail.');
                const value = item.tryGetProperty(detail.getString());
                Require(value?.valueKind === 'Object', 'Each successful item must contain its requested object data.');
                Require(['summary', 'self', 'subtree'].filter(name => item.tryGetProperty(name) !== undefined).length === 1, 'Each successful item must contain exactly its requested data key.');
                let known = true;
                for (const property of item.enumerateObject())
                    if (!['target', 'ok', 'detail', 'revision', 'matchedFields'].includes(property.name) && property.name !== detail.getString()) {
                        known = false;
                        break;
                    }
                Require(known, 'Unexpected successful item property.');
                Require(operation !== 'searchDesignerObjects' || detail.getString() === 'summary', 'Search results must be summaries.');
                const matched = item.tryGetProperty('matchedFields');
                if (matched !== undefined) {
                    let valid = detail.getString() === 'summary' && matched.valueKind === 'Array';
                    if (valid)
                        for (const field of matched.enumerateArray())
                            if (field.valueKind !== 'String' || isBuilderWhitespace(field.getString() ?? '')) {
                                valid = false;
                                break;
                            }
                    Require(valid, 'matchedFields must be a summary string array.');
                }
                if (item.getProperty('target').getProperty('kind').getString() === 'flow' && detail.getString() !== 'summary') {
                    let count = 0;
                    for (const _property of value.enumerateObject())
                        count++;
                    Require(count === 1 && value.tryGetProperty('childshapes')?.valueKind === 'Array', 'Flow definitions must contain only the complete childshapes collection.');
                }
            }
            else {
                properties(item, ['target', 'ok', 'error']);
                if (operation === 'searchDesignerObjects')
                    this.ValidateTarget(item.getProperty('target'));
                const error = item.tryGetProperty('error');
                Require(error?.valueKind === 'Object', 'Failed item must contain an error object.');
                properties(error, ['code', 'message', 'details', 'changeIndex']);
                this.ValidateError(error);
            }
        }
    }
    ValidateError(error) {
        text(error, 'code');
        const message = error.tryGetProperty('message');
        Require(message === undefined || message.valueKind === 'String', 'Error message must be a string.');
        const index = error.tryGetProperty('changeIndex');
        let valid = index === undefined;
        if (index?.valueKind === 'Number') {
            const value = this.primitives.TryGetInt32(index);
            valid = value.Success && value.Value >= 0;
        }
        Require(valid, 'changeIndex must be a nonnegative integer.');
    }
    ValidateTarget(target) {
        Require(target.valueKind === 'Object' && target.tryGetProperty('kind')?.valueKind === 'String', 'Target must contain kind.');
        const name = target.getProperty('kind').getString();
        Require(['dataReport', 'form', 'control', 'flow', 'node', 'sequenceFlow', 'variable'].includes(name), 'Unknown target kind.');
        if (name !== 'flow')
            text(target, 'id');
        if (name === 'control')
            text(target, 'formID');
        if (name === 'variable') {
            text(target, 'variableGroup');
            Require(['basic', 'listref', 'tempVars', 'filter'].includes(target.getProperty('variableGroup').getString()), 'Unknown variable group.');
        }
        let known = true;
        for (const property of target.enumerateObject())
            if (!(property.name === 'kind' || name !== 'flow' && property.name === 'id' || name === 'control' && property.name === 'formID' || name === 'variable' && property.name === 'variableGroup')) {
                known = false;
                break;
            }
        Require(known, 'Target contains unrelated properties.');
    }
}
