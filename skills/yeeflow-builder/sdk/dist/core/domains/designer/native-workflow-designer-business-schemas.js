// All DesignerBusinessSchemas methods from DesignerBusinessTools.cs; no reduced tool schema is introduced.
import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes } from '../../native-json-dom.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
export class NativeDesignerBusinessSchemas {
    hash;
    constructor(hash) {
        this.hash = hash;
    }
    String(value) { return Value.create(value, nativeJsonDomTypes.string, undefined, this.hash); }
    Strings(values) { return new Arr(values.map(value => this.String(value)), undefined, this.hash); }
    Text() { return new Obj([['type', this.String('string')], ['minLength', Value.create(1, nativeJsonDomTypes.int32, undefined, this.hash)]], undefined, this.hash); }
    Constant(value) { return new Obj([['const', this.String(value)]], undefined, this.hash); }
    Envelope(properties, required) { return new Obj([['type', this.String('object')], ['additionalProperties', Value.create(false, nativeJsonDomTypes.boolean, undefined, this.hash)], ['properties', properties], ['required', this.Strings(required)]], undefined, this.hash); }
    Target(kind) { return this.Envelope(new Obj([['kind', this.Constant(kind)]], undefined, this.hash), ['kind']); }
    For(action) {
        if (action === 'designer_edit') {
            const branches = new Arr([], undefined, this.hash);
            for (const kind of ['control', 'form', 'flow', 'node', 'sequenceFlow']) {
                const target = this.Target(kind);
                if (kind !== 'flow') {
                    n(target.get('properties')).set('id', this.Text());
                    n(target.get('required')).asArray().add(this.String('id'));
                }
                if (kind === 'control') {
                    n(target.get('properties')).set('formID', this.Text());
                    n(target.get('required')).asArray().add(this.String('formID'));
                }
                branches.add(target);
            }
            const schema = this.Envelope(new Obj([['target', new Obj([['oneOf', branches]], undefined, this.hash)], ['requirement', this.Text()], ['replacementType', this.Text()]], undefined, this.hash), ['target', 'requirement']);
            schema.set('if', new Obj([['required', this.Strings(['replacementType'])]], undefined, this.hash));
            schema.set('then', new Obj([['properties', new Obj([['target', new Obj([['properties', new Obj([['kind', this.Constant('control')]], undefined, this.hash)]], undefined, this.hash)]], undefined, this.hash)]], undefined, this.hash));
            return schema.toJsonString();
        }
        if (action === 'designer_manage_form') {
            const branches = new Arr([], undefined, this.hash);
            for (const operation of ['create', 'copy', 'delete']) {
                const properties = new Obj([['operation', this.Constant(operation)]], undefined, this.hash), required = ['operation'];
                if (operation === 'delete') {
                    properties.set('formID', this.Text());
                    required.push('formID');
                }
                else {
                    properties.set('formName', this.Text());
                    properties.set('formType', new Obj([['type', this.String('integer')], ['enum', new Arr((operation === 'create' ? [1, 2, 5] : [2, 5]).map(value => Value.create(value, nativeJsonDomTypes.int32, undefined, this.hash)), undefined, this.hash)]], undefined, this.hash));
                    required.push('formName', 'formType');
                    if (operation === 'create')
                        properties.set('requirement', this.Text());
                    else {
                        properties.set('sourceID', this.Text());
                        required.push('sourceID');
                    }
                }
                branches.add(this.Envelope(properties, required));
            }
            return new Obj([['oneOf', branches]], undefined, this.hash).toJsonString();
        }
        const mutations = new Arr([], undefined, this.hash);
        for (const operation of ['create', 'update', 'delete']) {
            const properties = new Obj([['operation', this.Constant(operation)], ['id', this.Text()], ['variableGroup', new Obj([['type', this.String('string')], ['enum', this.Strings(['basic', 'listref', 'tempVars', 'filter'])]], undefined, this.hash)]], undefined, this.hash), required = ['operation', 'id', 'variableGroup'];
            if (operation !== 'delete') {
                properties.set('value', new Obj([['type', this.String('object')]], undefined, this.hash));
                required.push('value');
                properties.set('unsetPaths', new Obj([['type', this.String('array')], ['items', this.Text()]], undefined, this.hash));
            }
            mutations.add(this.Envelope(properties, required));
        }
        return this.Envelope(new Obj([['operations', new Obj([['type', this.String('array')], ['minItems', Value.create(1, nativeJsonDomTypes.int32, undefined, this.hash)], ['maxItems', Value.create(100, nativeJsonDomTypes.int32, undefined, this.hash)], ['items', new Obj([['oneOf', mutations]], undefined, this.hash)]], undefined, this.hash)]], undefined, this.hash), ['operations']).toJsonString();
    }
    static ReadString(value, property) {
        const field = value.tryGetProperty(property), text = field?.valueKind === 'String' ? field.getString() : '';
        return [!isBuilderWhitespace(text), text];
    }
    static ValidTarget(target) {
        if (target.valueKind !== 'Object')
            return false;
        const [valid, kind] = this.ReadString(target, 'kind');
        if (!valid)
            return false;
        const keys = kind === 'flow' ? ['kind'] : kind === 'control' ? ['kind', 'id', 'formID'] : ['form', 'node', 'sequenceFlow'].includes(kind) ? ['kind', 'id'] : [];
        if (keys.length === 0)
            return false;
        let count = 0;
        for (const _property of target.enumerateObject())
            count++;
        return count === keys.length && keys.every(key => this.ReadString(target, key)[0]);
    }
    static ValidMutations(source) {
        if (source.valueKind !== 'Array')
            return false;
        const length = source.getArrayLength();
        if (length < 1 || length > 100)
            return false;
        for (const item of source.enumerateArray()) {
            if (item.valueKind !== 'Object')
                return false;
            const [operationValid, operation] = this.ReadString(item, 'operation');
            if (!operationValid || !this.ReadString(item, 'id')[0])
                return false;
            const [groupValid, group] = this.ReadString(item, 'variableGroup');
            if (!groupValid || !['basic', 'listref', 'tempVars', 'filter'].includes(group))
                return false;
            const allowed = operation === 'delete' ? ['operation', 'id', 'variableGroup'] : ['operation', 'id', 'variableGroup', 'value', 'unsetPaths'];
            for (const property of item.enumerateObject())
                if (!allowed.includes(property.name))
                    return false;
            if (operation !== 'delete' && (!['create', 'update'].includes(operation) || item.tryGetProperty('value')?.valueKind !== 'Object'))
                return false;
            const paths = item.tryGetProperty('unsetPaths');
            if (paths !== undefined) {
                if (paths.valueKind !== 'Array')
                    return false;
                for (const path of paths.enumerateArray())
                    if (path.valueKind !== 'String')
                        return false;
            }
        }
        return true;
    }
}
