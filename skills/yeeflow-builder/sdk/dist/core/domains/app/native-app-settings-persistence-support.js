import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace } from '../../../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, nativeJsonDomTypes as Types } from '../../native-json-dom.js';
import { compileNativeJsonSchemaRaw } from '../../json-schema.js';
import { getNativeSchemaListDetails } from '../../json-schema-diagnostics.js';
import { nativeListObject as n, nativeListEnumerable as sequence, mapNativeListSequence as select, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { NativeAppConfigurationSupport } from './native-configuration-support.js';
function objects(nodes) { const source = sequence(nodes); return (function* () { for (const item of source)
    if (item instanceof Obj)
        yield item; })(); }
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
const validation = (message) => { throw new NativeChildRuntimeError('AIBuilderValidationException', message, 'AI_INVALID_REQUEST'); };
/** Entire original AppStylesPersistence.cs, retaining the actual Config and Ext JsonElements. */
export class NativeAppStylesPersistence {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Find(themes, scope) {
        const matches = [];
        for (const theme of sequence(themes))
            if (n(theme).ID === n(scope).AppCategory)
                matches.push(theme);
        if (matches.length > 1 || matches.some(theme => n(theme).Type !== 0))
            invalid('The application Master theme identity is ambiguous or has another type.');
        return this.Primitives.SingleOrDefault(matches);
    }
    Project(theme) {
        const config = theme?.Config == null ? null : this.Primitives.Deserialize(theme.Config, this.Primitives.StylesType, 'context');
        if (config === null)
            return null;
        let id = null;
        const ext = n(theme).Ext;
        if (ext?.valueKind === 'Object') {
            const value = ext.tryGetProperty('controlDefaultId');
            if (value !== undefined) {
                if (value.valueKind !== 'String' && value.valueKind !== 'Null')
                    invalid('Master Ext.controlDefaultId must be a string.');
                id = value.getString();
            }
        }
        return { ...config, ControlDefaultId: id };
    }
}
/** Entire original AppAppearanceAssembly.cs, with Source defaults, diagnostics and recursive reference checks. */
export class NativeAppAppearanceAssembly {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Assemble(configuration, defaultLabels, existing, schema) {
        const keys = ['color1', 'color2', 'font1', 'font2'];
        if (defaultLabels.valueKind !== 'Object' || [...defaultLabels.enumerateObject()].length !== 4 || keys.some(key => {
            const label = defaultLabels.tryGetProperty(key);
            return label === undefined || label.valueKind !== 'String' || isBuilderWhitespace(n(label.getString()));
        }))
            validation('defaultLabels must contain runtime translations of color1, color2, font1 and font2.');
        const color1 = n(defaultLabels.getProperty('color1').getString()), color2 = n(defaultLabels.getProperty('color2').getString());
        const font1 = n(defaultLabels.getProperty('font1').getString()), font2 = n(defaultLabels.getProperty('font2').getString());
        const result = n(Node.parse(configuration.getRawText(), undefined, {}, this.Primitives.HashContext)).asObject();
        if (result.count === 0)
            validation('At least one appearance property is required.');
        if (result.get('CustomColors') === null && (result.containsKey('CustomColors') || (existing?.CustomColors?.length ?? 0) === 0))
            result.set('CustomColors', new Arr());
        if (result.get('CustomFonts') === null && (result.containsKey('CustomFonts') || (existing?.CustomFonts?.length ?? 0) === 0))
            result.set('CustomFonts', new Arr());
        for (const key of ['CustomColors', 'CustomFonts']) {
            const collection = result.get(key);
            if (collection instanceof Arr)
                for (const item of collection)
                    if (item instanceof Obj && !item.containsKey('id'))
                        item.set('id', Node.convertFromValue(this.Primitives.NewGuidToString(), Types.string));
        }
        const colors = result.get('CustomColors');
        if (colors instanceof Arr && (colors.count === 0 || (existing?.CustomColors?.length ?? 0) === 0)) {
            for (const entry of [{ Id: 'extra-color-2', Label: color2, Value: '#F61515' }, { Id: 'extra-color-1', Label: color1, Value: '#F9C434' }])
                if (!any(objects(colors), item => item.get('id')?.getValue(Types.string) === entry.Id))
                    colors.insert(0, new Obj([
                        ['id', Node.convertFromValue(entry.Id, Types.string)], ['label', Node.convertFromValue(entry.Label, Types.string)], ['value', Node.convertFromValue(entry.Value, Types.string)],
                    ], undefined, this.Primitives.HashContext));
        }
        const fonts = result.get('CustomFonts');
        if (fonts instanceof Arr && (fonts.count === 0 || (existing?.CustomFonts?.length ?? 0) === 0))
            for (const label of [font2, font1])
                if (!any(objects(fonts), item => item.get('label')?.getValue(Types.string) === label))
                    fonts.insert(0, new Obj([
                        ['id', Node.convertFromValue(this.Primitives.NewGuidToString(), Types.string)], ['label', Node.convertFromValue(label, Types.string)],
                    ], undefined, this.Primitives.HashContext));
        const output = this.Primitives.SerializeNodeDefault(result);
        const resultValidation = compileNativeJsonSchemaRaw(schema).evaluateHierarchyText(output.getRawText());
        if (!resultValidation.valid) {
            const issues = this.Primitives.DistinctIssues((function* () {
                for (const detail of getNativeSchemaListDetails(resultValidation))
                    if (!detail.valid && Object.keys(detail.errors).length > 0)
                        for (const [keyword, message] of Object.entries(detail.errors))
                            yield { path: detail.path, keyword, message };
            })());
            const first = [];
            for (const issue of issues) {
                first.push(issue);
                if (first.length === 12)
                    break;
            }
            const error = new NativeChildRuntimeError('AIBuilderValidationException', 'Appearance does not match its Schema. ' + first.map(issue => `${issue.path}: ${issue.message}`).join('; '), 'AI_INVALID_REQUEST');
            this.Primitives.SetExceptionData(error, 'validationIssues', first);
            throw error;
        }
        const definition = this.Primitives.Deserialize(output, this.Primitives.AppearanceType, 'context');
        const error = this.ValidateReferences(n(definition), existing, output);
        if (error !== null)
            validation(error);
        return output;
    }
    ValidateReferences(definition, existing, output) {
        for (const entries of [definition.CustomColors === null ? null : select(definition.CustomColors, item => [n(item).Id, item.Label]),
            definition.CustomFonts === null ? null : select(definition.CustomFonts, item => [n(item).Id, item.Label])]) {
            if (entries === null)
                continue;
            const ids = new Set(), labels = new Set();
            for (const [id, label] of entries) {
                const duplicateId = ids.has(id);
                if (!duplicateId)
                    ids.add(id);
                if (duplicateId || !this.Primitives.RegexLabelIsMatch(label, '^[\\w\\s\\u4e00-\\u9fa5]+$'))
                    return 'Color/font IDs and normalized labels must be unique; labels may contain letters, digits, underscores, spaces, and Chinese characters.';
                const normalized = this.Normalize(n(label));
                if (labels.has(normalized))
                    return 'Color/font IDs and normalized labels must be unique; labels may contain letters, digits, underscores, spaces, and Chinese characters.';
                labels.add(normalized);
            }
        }
        const colors = new Set();
        for (const item of sequence(definition.CustomColors ?? existing?.CustomColors ?? []))
            if (n(item).Id !== 'extra-color-1' && item.Id !== 'extra-color-2')
                colors.add(this.Normalize(item.Label));
        const fonts = new Set();
        for (const item of sequence(definition.CustomFonts ?? existing?.CustomFonts ?? []))
            fonts.add(this.Normalize(n(item).Label));
        const checkStrings = (value) => {
            if (value.valueKind === 'String') {
                const text = n(value.getString());
                for (const name of this.Primitives.RegexColorMatches(text, 'var\\(--cus-c--([^)]+)\\)'))
                    if (!colors.has(name))
                        return `Unknown custom color reference '${name}'. Include its authoritative definition.`;
                if (text.startsWith('cus-f--') && !fonts.has(text.slice(7)))
                    return `Unknown custom font reference '${text.slice(7)}'. Include its authoritative definition.`;
            }
            else if (value.valueKind === 'Object') {
                for (const property of value.enumerateObject()) {
                    const error = checkStrings(property.value);
                    if (error !== null)
                        return error;
                }
            }
            else if (value.valueKind === 'Array')
                for (const item of value.enumerateArray()) {
                    const error = checkStrings(item);
                    if (error !== null)
                        return error;
                }
            return null;
        };
        return checkStrings(output);
    }
    Normalize(label) { return this.Primitives.RegexNormalize(label, '\\s+', '_'); }
}
/** Complete original persistence pure helpers. Array normalization deliberately stops at LayoutView/Config/Ext. */
export class NativeAppSettingsPersistenceSupport {
    Primitives;
    constructor(Primitives) {
        this.Primitives = Primitives;
    }
    Equivalent(current, prepared) { return Node.deepEquals(this.Normalize(current), this.Normalize(prepared)); }
    Normalize(element) {
        const node = Node.parse(element.getRawText(), undefined, {}, this.Primitives.HashContext);
        if (node instanceof Arr) {
            for (const record of node)
                if (record instanceof Obj)
                    this.NormalizeRecord(record);
            const key = any(objects(node), record => record.containsKey('CategoryID')) ? 'CategoryID' : 'ID';
            this.Sort(node, record => record.get(key)?.toString() ?? null);
        }
        else if (node instanceof Obj)
            this.NormalizeRecord(node);
        return node;
    }
    NormalizeRecord(record) {
        for (const [name, key] of [['Metadatas', 'ID'], ['Tags', 'TagID'], ['Themes', 'ID']]) {
            const rows = record.get(name);
            if (rows instanceof Arr)
                this.Sort(rows, item => item.get(key)?.toString() ?? null);
        }
        const permissions = record.get('Perms');
        if (permissions instanceof Arr)
            this.Sort(permissions, item => (item.get('PermType')?.toString() ?? '') + ':' + (item.get('PermObjID')?.toString() ?? ''));
    }
    Sort(records, key) {
        for (const item of records)
            if (!(item instanceof Obj) || key(item) === null)
                return;
        const ordered = [...this.Primitives.OrderByOrdinal((function* () { for (const item of records)
                if (item instanceof Obj)
                    yield item; })(), key)];
        records.clear();
        for (const record of ordered)
            records.add(record);
    }
    ReadIconBackground(icon) {
        if (icon === null || !this.Primitives.TrimStart(icon).startsWith('{'))
            return null;
        try {
            const document = this.Primitives.ParseJsonDocument(icon);
            try {
                const background = document.rootElement.tryGetProperty('b');
                return background?.valueKind === 'String' ? background.getString() : null;
            }
            finally {
                document.dispose();
            }
        }
        catch (error) {
            if (this.Primitives.IsJsonException(error))
                return null;
            throw error;
        }
    }
    HasExistingDisplayName(entries, id) {
        return any(entries, entry => n(entry).ListID === id && !isBuilderWhitespace(entry.DisplayName ?? '') || entry.List !== null && this.HasExistingDisplayName(entry.List, id));
    }
    PreserveRecordExtensions(existing, updated, key, fallback = null, tree = null) {
        const identity = (record) => (record.get(key) ?? (fallback === null ? null : record.get(fallback)))?.getValue(Types.string) ?? null;
        const baseline = tree === null ? (function* () { for (const record of existing)
            if (record instanceof Obj)
                yield record; })() : tree;
        const result = new Arr();
        for (const item of updated)
            if (item instanceof Obj) {
                const matching = () => (function* () { for (const record of baseline) {
                    const id = identity(record);
                    if (id !== null && id === identity(item))
                        yield record;
                } })();
                const previous = tree === null ? this.Primitives.SingleOrDefault(matching())
                    : this.Primitives.FirstOrDefault(matching(), record => record.parent === existing && Node.deepEquals(record.get('IsHidden'), item.get('IsHidden')))
                        ?? this.Primitives.FirstOrDefault(matching(), record => record.parent === existing) ?? this.Primitives.FirstOrDefault(matching());
                if (previous !== null && tree !== null) {
                    const index = tree.indexOf(previous);
                    if (index >= 0)
                        tree.splice(index, 1);
                }
                const merged = previous?.deepClone().asObject() ?? new Obj([], undefined, this.Primitives.HashContext);
                NativeAppConfigurationSupport.Merge(merged, item);
                const changed = item.get('list');
                if (changed instanceof Arr)
                    merged.set('list', this.PreserveRecordExtensions(previous?.get('list') instanceof Arr ? previous.get('list') : new Arr(), changed, key, fallback, tree));
                result.add(merged);
            }
        return result;
    }
}
