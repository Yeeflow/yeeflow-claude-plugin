import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { nativeListObject as n } from '../list/native-definition-projection.js';
import { NativeAppConfigurationSupport } from './native-configuration-support.js';
import { NativeAppSettingsInputException } from './native-shared-settings-batch.js';
/** Only the two directly required original AppMenusAssembly members; no alternate menu assembly. */
export class NativeAppMenusInputConfiguration {
    HashContext;
    constructor(HashContext) {
        this.HashContext = HashContext;
    }
    InputConfiguration(resultSchema, editing) {
        const schema = n(Node.parse(resultSchema, undefined, {}, this.HashContext));
        this.Relax(schema);
        if (editing) {
            NativeAppConfigurationSupport.AllowPartial(schema, true);
            schema.set('minProperties', Node.convertFromValue(1, Types.int32));
        }
        return schema;
    }
    Relax(node) {
        if (node instanceof Obj) {
            const properties = node.get('properties'), appId = properties instanceof Obj ? properties.get('AppID') : null;
            if (properties instanceof Obj && appId instanceof Obj)
                properties.set('AppID', new Obj([['oneOf', new Arr([appId.deepClone(),
                            new Obj([['type', Node.convertFromValue('string', Types.string)], ['pattern', Node.convertFromValue('^[0-9]+$', Types.string)]], undefined, this.HashContext)])]], undefined, this.HashContext));
            const required = node.get('required');
            if (required instanceof Arr)
                for (const key of ['ID', 'Title', 'Path', 'Key'])
                    for (let index = required.count - 1; index >= 0; index--)
                        if (required.getAt(index)?.getValue(Types.string) === key)
                            required.removeAt(index);
            for (const [, child] of node)
                this.Relax(child);
        }
        else if (node instanceof Arr)
            for (const child of node)
                this.Relax(child);
    }
}
/** All original AppSettingsInputSchema members; mutations use the sole physical JsonNode implementation. */
export class NativeAppSettingsInputSchema {
    Primitives;
    Menus;
    static NavigationBorderTypes = new Map([['default', '99'], ['none', '0'], ['solid', '1'], ['double', '2'], ['dotted', '3'], ['dashed', '4'], ['groove', '5']]);
    static SharedSchemaPath = 'schemas/app/settings-batch/shared-changes.schema.json';
    static MaxInputBytes = 256 * 1024;
    constructor(Primitives, Menus) {
        this.Primitives = Primitives;
        this.Menus = Menus;
    }
    Object(entries = []) { return new Obj(entries, undefined, this.Primitives.HashContext); }
    Strings(values) { const items = []; for (const value of values)
        items.push(Node.convertFromValue(value, Types.string)); return new Arr(items); }
    Required(context, section) { return this.Document(context, `schemas/app/${section}/schema.json`); }
    Document(context, path) {
        return this.Primitives.Query.SingleOrDefault(n(n(context).ResourceSnapshot).Resources, resource => n(resource).RelativePath === path)?.Content
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'The fixed settings schema is unavailable: ' + path); })();
    }
    ChangesSchema(section, source) {
        const input = n(Node.parse(source, undefined, {}, this.Primitives.HashContext)).asObject();
        input.remove('$schema');
        input.remove('required');
        input.set('minProperties', Node.convertFromValue(1, Types.int32));
        if (section === 'styles')
            this.AllowPartialObjects(input);
        if (section === 'app-info') {
            n(input.get('properties')).asObject().remove('WorkspaceID');
            input.set('description', Node.convertFromValue("Changes to an existing application's basic information. Submit only changed properties; omitted properties retain their current values.", Types.string));
        }
        return input;
    }
    Build(context) {
        const schema = n(Node.parse(this.Document(context, NativeAppSettingsInputSchema.SharedSchemaPath), undefined, {}, this.Primitives.HashContext)).asObject();
        const definitions = n(schema.get('$defs')).asObject();
        const addBranch = (section) => n(schema.get('oneOf')).asArray().add(this.Object([['properties', this.Object([
                    ['section', this.Object([['const', Node.convertFromValue(section, Types.string)]])], ['data', this.Object([['$ref', Node.convertFromValue('#/$defs/' + section, Types.string)]])],
                ])]]));
        const include = (section, input) => { this.Rebase(input, '#/$defs/' + section); definitions.set(section, input); addBranch(section); };
        for (const section of ['app-info', 'styles']) {
            const input = this.ChangesSchema(section, this.Required(context, section));
            include(section, input);
        }
        const layout = n(Node.parse(this.Required(context, 'layout'), undefined, {}, this.Primitives.HashContext)).asObject();
        layout.set('additionalProperties', Node.convertFromValue(false, Types.boolean));
        const menus = this.Menus.InputConfiguration(this.Required(context, 'menus'), true).asObject();
        this.Rebase(menus, '#/$defs/menuInput');
        definitions.set('menuInput', menus);
        for (const property of ['sort', 'sortVer', 'closeautoadd'])
            n(layout.get('properties')).set(property, n(n(menus.get('properties')).get(property)).deepClone());
        const appearance = n(Node.parse(this.Required(context, 'appearance'), undefined, {}, this.Primitives.HashContext)).asObject();
        for (const kind of ['color', 'font']) {
            const item = n(n(appearance.get('$defs')).get(kind));
            n(n(item.get('properties')).get('id')).set('description', Node.convertFromValue('Only an existing ID returned by get_app_settings. Omit for creation; code generates IDs and missing platform default records.', Types.string));
            item.set('required', new Arr());
            item.set('anyOf', new Arr([this.Object([['required', this.Strings(['id'])], ['minProperties', Node.convertFromValue(2, Types.int32)]]),
                this.Object([['not', this.Object([['required', this.Strings(['id'])]])], ['required', this.Strings(kind === 'color' ? ['label', 'value'] : ['label'])]])]));
        }
        const navigationBorder = n(n(n(appearance.get('$defs')).get('border')).get('properties')).get('type');
        const borderTypes = n(n(navigationBorder).get('enum')).asArray();
        for (const name of NativeAppSettingsInputSchema.NavigationBorderTypes.keys())
            borderTypes.addValue(name, Types.string);
        n(navigationBorder).set('description', Node.convertFromValue('Use the requested border name, such as dashed or double. Existing native codes are accepted.', Types.string));
        appearance.set('minProperties', Node.convertFromValue(1, Types.int32));
        this.Rebase(appearance, '#/$defs/appearanceInput');
        definitions.set('appearanceInput', appearance);
        n(layout.get('properties')).set('attrs', this.Object([['$ref', Node.convertFromValue('#/$defs/appearanceInput', Types.string)]]));
        n(layout.get('properties')).set('defaultLabels', this.Object([['$ref', Node.convertFromValue('#/$defs/defaultLabels', Types.string)]]));
        n(layout.get('properties')).set('reorderMenus', this.Object([['type', Node.convertFromValue('boolean', Types.string)]]));
        n(layout.get('properties')).set('removeEmptyMenuGroupIds', this.Object([['type', Node.convertFromValue('array', Types.string)], ['minItems', Node.convertFromValue(1, Types.int32)], ['uniqueItems', Node.convertFromValue(true, Types.boolean)],
            ['items', this.Object([['type', Node.convertFromValue('string', Types.string)], ['minLength', Node.convertFromValue(1, Types.int32)]])], ['description', Node.convertFromValue('Exact saved IDs of explicitly requested empty navigation menu groups to remove.', Types.string)]]));
        layout.set('anyOf', new Arr(['attrs', 'sort', 'sortVer', 'closeautoadd', 'customcss', 'removeEmptyMenuGroupIds'].map(property => this.Object([['required', this.Strings([property])]]))));
        layout.set('if', this.Object([['required', this.Strings(['attrs'])]]));
        layout.set('then', this.Object([['required', this.Strings(['defaultLabels'])]]));
        definitions.set('layout', layout);
        addBranch('layout');
        return schema;
    }
    Validate(context, section, data) {
        const request = this.Primitives.SerializeRequestDefault(section, data);
        if (this.Primitives.GetUtf8ByteCount(request.getRawText()) > NativeAppSettingsInputSchema.MaxInputBytes)
            throw new NativeAppSettingsInputException('$.data', `Settings input must not exceed ${NativeAppSettingsInputSchema.MaxInputBytes} UTF-8 bytes.`);
        if (this.CountRecords(data) > 200)
            throw new NativeAppSettingsInputException('$.data', 'A settings batch must not contain more than 200 submitted records.');
        const result = compileNativeJsonSchemaRaw(this.Build(context).toJsonString()).evaluateHierarchyText(request.getRawText());
        if (!result.valid) {
            const issues = this.Primitives.DistinctOrdinal((function* () {
                for (const detail of getNativeSchemaListDetails(result))
                    if (!detail.valid && Object.keys(detail.errors).length > 0)
                        for (const message of Object.values(detail.errors))
                            yield `${detail.path}: ${message}`;
            })());
            const first = [];
            for (const issue of issues) {
                first.push(issue);
                if (first.length === 8)
                    break;
            }
            throw new NativeAppSettingsInputException('$.data', 'Settings input does not match its section schema. ' + first.join('; '));
        }
    }
    CountRecords(value) {
        if (value.valueKind === 'Array') {
            const length = value.getArrayLength();
            let sum = 0;
            for (const item of value.enumerateArray())
                sum = this.Primitives.AddInt32Checked(sum, this.CountRecords(item));
            return this.Primitives.AddInt32Unchecked(length, sum);
        }
        if (value.valueKind === 'Object') {
            let sum = 0;
            for (const property of value.enumerateObject())
                sum = this.Primitives.AddInt32Checked(sum, this.CountRecords(property.value));
            return sum;
        }
        return 0;
    }
    AllowPartialObjects(node) {
        if (node instanceof Obj) {
            if (node.get('type')?.toString() === 'object') {
                node.remove('required');
                node.set('minProperties', Node.convertFromValue(1, Types.int32));
            }
            for (const [, value] of [...node])
                this.AllowPartialObjects(value);
        }
        else if (node instanceof Arr)
            for (const item of node)
                this.AllowPartialObjects(item);
    }
    Rebase(node, prefix) {
        if (node instanceof Obj) {
            node.remove('$schema');
            const reference = node.get('$ref');
            if (reference instanceof Value) {
                const value = reference.tryGetValue(Types.string);
                if (value.success && n(value.value).startsWith('#'))
                    node.set('$ref', Node.convertFromValue(prefix + value.value.slice(1), Types.string));
            }
            for (const [, value] of node)
                this.Rebase(value, prefix);
        }
        else if (node instanceof Arr)
            for (const item of node)
                this.Rebase(item, prefix);
    }
}
