import { NativeJsonElement } from '../../../contracts/native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { readNativeSublistString, throwNativeSublistArgument } from './native-sublist-configuration.js';
import { nativeListObject as n, nativeListEnumerable } from '../list/native-definition-projection.js';
export class NativeSublistChildBuildPolicy {
    Primitives;
    static HeadingType = 'heading';
    static FlexGridType = 'flex_grid';
    static FlexGridStructuralPaths = new Set(['/attrs/columns', '/attrs/rows']);
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    PrepareOverrides(type, request, properties) {
        if (properties.valueKind !== 'Array')
            throwNativeSublistArgument('control properties must be an array.', 'properties');
        const text = request.tryGetProperty('text');
        if (text === undefined)
            return properties;
        if (type !== NativeSublistChildBuildPolicy.HeadingType)
            throwNativeSublistArgument(`Control type '${type ?? ''}' does not support the text parameter. Use documented properties instead.`);
        const title = readNativeSublistString(text, 'text'), overrides = Node.parse(properties.getRawText(), undefined, {}, this.Primitives.JsonDomHashContext)?.asArray() ?? throwNativeSublistArgument('control properties must be an array.', 'properties');
        if (!this.ContainsPath(overrides, '/attrs/headc/title/value')) {
            const item = new Obj(undefined, undefined, this.Primitives.JsonDomHashContext);
            item.set('path', Val.create('/attrs/headc/title/value', nativeJsonDomTypes.string));
            item.set('value', Val.create(title, nativeJsonDomTypes.string));
            overrides.add(item);
        }
        return this.Primitives.SerializeDefaultNodeToElement(overrides);
    }
    ValidateRequiredProperties(type, sample, properties, contract) {
        const suppliedPaths = new Set();
        for (const property of properties.enumerateArray()) {
            const path = property.tryGetProperty('path');
            if (path === undefined || path.valueKind !== 'String')
                throwNativeSublistArgument('Each control property requires a string path.', 'properties');
            suppliedPaths.add(path.getString());
        }
        const missing = [];
        for (const [path, rule] of nativeListEnumerable(n(contract).Properties))
            if (n(rule).Required && !suppliedPaths.has(path) && !this.CanPreserveFromSample(type, sample, path))
                missing.push(path);
        if (missing.length === 0)
            return;
        if (type === NativeSublistChildBuildPolicy.HeadingType && missing.includes('/attrs/headc/title/value'))
            throwNativeSublistArgument('A heading requires its visible text. Supply the text parameter, or provide the documented heading properties.');
        throwNativeSublistArgument(`Control type '${type ?? ''}' requires properties: ${missing.join(', ')}.`);
    }
    CanPreserveFromSample(type, sample, path) { return type === NativeSublistChildBuildPolicy.FlexGridType && NativeSublistChildBuildPolicy.FlexGridStructuralPaths.has(path) && this.HasPointer(sample, path); }
    ContainsPath(overrides, path) { for (const item of n(overrides))
        if (item instanceof Obj && item.get('path')?.getValue(nativeJsonDomTypes.string) === path)
            return true; return false; }
    HasPointer(source, pointer) {
        let current = source;
        for (const segment of n(pointer).split('/').filter(segment => segment.length !== 0)) {
            current = current instanceof Obj ? current.get(segment) : null;
            if (current === null)
                return false;
        }
        return true;
    }
}
