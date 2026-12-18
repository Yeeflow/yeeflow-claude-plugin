import { NativeJsonElement } from '../../native-json-element.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Value, nativeJsonDomTypes as types } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { ordinalIgnoreCaseKey } from '../../../contracts/ordinal.js';
import { nativeDataListLayoutContract as contract, tryNativeDataListLayoutInt32 } from './native-layout-contract.js';
import { resolveNativeDataListLayoutField as resolve, resolveNativeDataListLayoutFieldName as resolveName } from './native-field-references.js';
import { createNativeDataListViewDescriptor } from './native-default-view-fields.js';
import { nativeListObject, nativeListEnumerable } from './native-definition-projection.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
const string = (node) => node?.getValue('System.String') ?? null;
const tryString = (node) => { const value = node instanceof Value ? node.tryGetValue('System.String') : null; return value?.success ? value.value : null; };
/** Complete original Handler's native DOM business helpers. SDK/globalization operations are explicit shared dependencies. */
export class NativeDataListLayoutConfiguration {
    Numbers;
    NewGuidString;
    HashContext;
    constructor(Numbers, NewGuidString, HashContext) {
        this.Numbers = Numbers;
        this.NewGuidString = NewGuidString;
        this.HashContext = HashContext;
    }
    Object() { return new Obj(undefined, undefined, this.HashContext); }
    Array(items = []) { return new Arr(items, undefined, this.HashContext); }
    String(value) { return Value.create(value, types.string); }
    Integer(value) { return Value.create(value, types.int32); }
    Boolean(value) { return Value.create(value, types.boolean); }
    Parse(value) { return Node.parse(value.getRawText(), undefined, {}, this.HashContext); }
    Element(value, options = 'default') { return new NativeJsonElement(value?.toJsonString(options) ?? 'null', { maxDepth: options === 'context' ? 224 : 64 }); }
    NameFor(type) { return contract.GetSampleName(type); }
    ToUrlSlug(value) {
        let result = '', lastWasHyphen = true;
        // Source enumerates UTF-16 chars; non-ASCII surrogate halves have the same hyphen state effect.
        for (let index = 0, text = trimBuilderWhitespace(value); index < text.length; index++) {
            const character = text[index];
            if (/^[a-zA-Z0-9]$/.test(character)) {
                result += character.toLowerCase();
                lastWasHyphen = false;
            }
            else if (!lastWasHyphen && result.length > 0) {
                result += '-';
                lastWasHyphen = true;
            }
        }
        if (lastWasHyphen && result.length > 0)
            result = result.slice(0, -1);
        return result;
    }
    CreateUniqueUrl(source, title, type, layouts, currentLayoutId) {
        let slug = this.ToUrlSlug(source);
        if (slug.length === 0)
            slug = this.ToUrlSlug(title ?? '');
        if (slug.length === 0)
            slug = `view-${this.NameFor(type)}`;
        const used = new Set();
        for (const value of nativeListEnumerable(layouts)) {
            const layout = nativeListObject(value);
            if (layout.LayoutId !== currentLayoutId && layout.Url !== null)
                used.add(ordinalIgnoreCaseKey(trimBuilderWhitespace(layout.Url)));
        }
        if (!used.has(ordinalIgnoreCaseKey(slug)))
            return slug;
        for (let suffix = 2;; suffix++) {
            const candidate = `${slug}-${suffix}`;
            if (!used.has(ordinalIgnoreCaseKey(candidate)))
                return candidate;
        }
    }
    ValidateExt1Property(type, property) { if (!contract.GetExt1Properties(type).has(property))
        argument(`Ext1.${property} is not valid for layout Type '${type}'.`); }
    SanitizeTypeSpecificProperties(type, view, ext1) {
        for (const key of [...ext1].map(([key]) => key).filter(key => !contract.GetExt1Properties(type).has(key)))
            ext1.remove(key);
        this.RemoveDisplayStyle(view);
    }
    RemoveDisplayStyle(node) {
        if (node instanceof Obj) {
            node.remove('displayStyle');
            for (const child of [...node].map(([, value]) => value))
                this.RemoveDisplayStyle(child);
        }
        else if (node instanceof Arr)
            for (const child of node)
                this.RemoveDisplayStyle(child);
    }
    ReadCurrentApplicationGroupMarker(principal) {
        const marker = principal.tryGetProperty('currentApplicationGroup');
        if (marker === undefined || marker.valueKind === 'False')
            return false;
        if (marker.valueKind === 'True')
            return true;
        return argument('read.currentApplicationGroup must be a boolean when supplied.');
    }
    HasCurrentApplicationGroup(read) {
        if (read?.valueKind !== 'Array')
            return false;
        for (const entry of read.enumerateArray())
            if (entry.valueKind === 'Object' && entry.tryGetProperty('currentApplicationGroup')?.valueKind === 'True')
                return true;
        return false;
    }
    NormalizePrincipalType(type) {
        const numeric = type.valueKind === 'Number' ? tryNativeDataListLayoutInt32(type) : null;
        if (numeric !== null && numeric >= 1 && numeric <= 3)
            return numeric;
        if (type.valueKind === 'String') {
            const text = trimBuilderWhitespace(type.getString() ?? '').toLowerCase();
            if (text === 'user')
                return 1;
            if (text === 'organization' || text === 'organisation')
                return 2;
            if (text === 'group' || text === 'usergroup' || text === 'user-group')
                return 3;
        }
        return argument('read.Type must be 1 (user), 2 (organization), or 3 (user group).');
    }
    ValidateRead(isItemPerm, read, currentApplicationCategory, isExplicitRead) {
        const resolved = read?.clone() ?? new NativeJsonElement('[]');
        if (resolved.valueKind !== 'Array')
            argument('read must be an array of view-permission principals.');
        if (!isItemPerm) {
            if (resolved.getArrayLength() !== 0)
                argument('read must be empty when isItemPerm is false.');
            return new NativeJsonElement('[]');
        }
        if (resolved.getArrayLength() === 0)
            return new NativeJsonElement('[]');
        const normalized = this.Array();
        for (const person of resolved.enumerateArray()) {
            if (person.valueKind !== 'Object')
                argument('read entries must be objects.');
            const upper = person.tryGetProperty('ID');
            if (upper !== undefined && person.tryGetProperty('Id') !== undefined)
                argument('read entries cannot contain both ID and Id.');
            const id = upper ?? person.tryGetProperty('Id');
            if (id?.valueKind !== 'String' || isBuilderWhitespace(id.getString()))
                argument('read entries must contain a non-empty ID.');
            const type = person.tryGetProperty('Type');
            if (type === undefined)
                argument('read entries must contain Type 1 (user), 2 (organization), or 3 (user group).');
            const principalType = this.NormalizePrincipalType(type), currentApplicationGroup = this.ReadCurrentApplicationGroupMarker(person), principal = this.Object();
            principal.set('ID', this.String(id.getString()));
            principal.set('Type', this.Integer(principalType));
            const name = person.tryGetProperty('Name');
            if (name !== undefined)
                principal.set('Name', this.Parse(name));
            if (currentApplicationGroup) {
                if (principalType !== 3)
                    argument('read.currentApplicationGroup is valid only for a Type 3 user group.');
                if (person.tryGetProperty('Attr') !== undefined)
                    argument('Do not provide read.Attr when currentApplicationGroup is true; Attr.Category is derived from trusted context.');
                if (isBuilderWhitespace(currentApplicationCategory ?? ''))
                    argument('A current-application user group requires trusted AppCategory in Run Context.');
                const attr = this.Object();
                attr.set('Category', this.String(currentApplicationCategory));
                principal.set('Attr', attr);
            }
            else {
                const attr = person.tryGetProperty('Attr');
                if (attr !== undefined) {
                    if (isExplicitRead)
                        argument('Do not provide read.Attr directly; use currentApplicationGroup:true for a current-application Type 3 user group.');
                    if (principalType !== 3)
                        argument('read.Attr is valid only for a Type 3 user group.');
                    const category = attr.valueKind === 'Object' ? attr.tryGetProperty('Category') : undefined;
                    if (category?.valueKind !== 'String' || isBuilderWhitespace(category.getString()))
                        argument('read.Attr.Category must be a non-empty string for a current-application user group.');
                    const value = this.Object();
                    value.set('Category', this.String(category.getString()));
                    principal.set('Attr', value);
                }
            }
            normalized.add(principal);
        }
        return this.Element(normalized);
    }
    Validate(type, view, ext1, validateSettings) {
        for (const name of contract.GetRequiredViewProperties(type))
            if (!view.containsKey(name) || view.get(name) === null)
                argument(`LayoutView.${name} is required for Type ${type}.`);
        for (const name of contract.GetRequiredExt1Properties(type))
            if (!ext1.containsKey(name) || ext1.get(name) === null)
                argument(`Ext1.${name} is required for Type ${type}.`);
        if (!validateSettings)
            return;
        const error = contract.GetSettingValidationError(type, this.Element(view));
        if (error !== null)
            argument(error);
        const layout = view.get('layout');
        if (type === 0 && layout instanceof Arr && layout.count === 0)
            argument('LayoutView.layout must contain at least one field for Type 0.');
    }
    RequireType(field, type, path) { if (field.Type !== type)
        argument(`${path} must reference a ${type} field.`); }
    RequireDisplayable(field, path) { if (['richtext', 'file-upload', 'icon-upload', 'signer'].includes(field.Type ?? ''))
        argument(`${path} cannot reference a ${field.Type ?? ''} field.`); }
    ValidateFieldContracts(type, view, fields) {
        if (type === 100 || type === 102)
            this.ValidateColorConfiguration(type, view, fields);
        if (type === 100) {
            const columns = nativeListObject(view.get('Columns')).asObject();
            this.RequireType(resolveName(string(nativeListObject(columns.get('StartTime'))), fields), 'datepicker', 'Calendar Columns.StartTime');
            this.RequireType(resolveName(string(nativeListObject(columns.get('EndTime'))), fields), 'datepicker', 'Calendar Columns.EndTime');
            this.RequireDisplayable(resolveName(string(nativeListObject(columns.get('Title'))), fields), 'Calendar Columns.Title');
            const description = tryString(columns.get('Description'));
            if (description !== null)
                this.RequireDisplayable(resolveName(description, fields), 'Calendar Columns.Description');
        }
        if (type === 102) {
            const columns = view.get('Columns');
            if (!(columns instanceof Obj))
                argument('LayoutView.Columns must be an object for Timeline Type 102.');
            for (const property of ['DateTime', 'Title'])
                if (isBuilderWhitespace(tryString(columns.get(property)) ?? ''))
                    argument(`LayoutView.Columns.${property} is required for Timeline Type 102.`);
            this.RequireType(resolveName(string(nativeListObject(columns.get('DateTime'))), fields), 'datepicker', 'Timeline Columns.DateTime');
            for (const property of ['Title', 'SubTitle', 'Description']) {
                const name = tryString(columns.get(property));
                if (name !== null)
                    this.RequireDisplayable(resolveName(name, fields), `Timeline Columns.${property}`);
            }
        }
        if (type === 998) {
            this.RequireType(resolveName(string(nativeListObject(view.get('TitleField'))), fields), 'input', 'News TitleField');
            const image = tryString(view.get('ImageField'));
            if (image !== null)
                this.RequireType(resolveName(image, fields), 'icon-upload', 'News ImageField');
            const summary = tryString(view.get('SummaryField'));
            if (summary !== null)
                this.RequireType(resolveName(summary, fields), 'input', 'News SummaryField');
        }
        if (type === 105) {
            this.RequireType(resolveName(string(nativeListObject(view.get('TaskNameField'))), fields), 'input', 'Gantt TaskNameField');
            for (const property of ['StartDateField', 'EndDateField']) {
                const field = resolveName(string(nativeListObject(view.get(property))), fields);
                this.RequireType(field, 'datepicker', `Gantt ${property}`);
                if (field.IsSystem)
                    argument(`Gantt ${property} cannot reference a system field.`);
            }
            const group = tryString(view.get('GroupByField'));
            if (group !== null) {
                const field = resolveName(group, fields);
                if (field.Type !== 'radio' && field.Type !== 'select')
                    argument('Gantt GroupByField must reference a radio or select field.');
            }
        }
    }
    RequiredColorMappingText(mapping, property) { const text = tryString(mapping.get(property)); return text !== null && !isBuilderWhitespace(text) ? text : argument(`LayoutView.ColorClassSetting.${property} must be a non-empty string.`); }
    ValidateColorMappingColor(type, mapping) {
        if (type === 102) {
            this.RequiredColorMappingText(mapping, 'Color');
            return;
        }
        const color = mapping.get('Color');
        if (!(color instanceof Obj) || isBuilderWhitespace(string(color.get('background')) ?? '') || isBuilderWhitespace(string(color.get('color')) ?? ''))
            argument('LayoutView.ColorClassSetting.Color must contain non-empty background and color strings for Calendar Type 100.');
    }
    ValidateColorConfiguration(type, view, fields) {
        const colorClass = tryString(view.get('ColorClass'));
        if (colorClass !== null && !isBuilderWhitespace(colorClass))
            this.RequireDisplayable(resolveName(colorClass, fields), 'ColorClass');
        const mappings = view.get('ColorClassSetting');
        if (!(mappings instanceof Arr))
            return;
        if (isBuilderWhitespace(tryString(view.get('ColorClass')) ?? ''))
            argument('LayoutView.ColorClass is required when ColorClassSetting is provided.');
        for (const item of mappings) {
            if (!(item instanceof Obj))
                argument('LayoutView.ColorClassSetting entries must be objects.');
            const id = this.RequiredColorMappingText(item, 'ID');
            if (this.RequiredColorMappingText(item, 'Name') !== id || this.RequiredColorMappingText(item, 'Code') !== id)
                argument('LayoutView.ColorClassSetting ID, Name, and Code must be identical.');
            this.ValidateColorMappingColor(type, item);
        }
    }
    ValidateCalendarExternalSettings(view) {
        const sources = view.get('ExternalSetting');
        if (sources === null)
            return;
        if (!(sources instanceof Arr))
            argument('LayoutView.ExternalSetting must be an array for Calendar Type 100.');
        for (const source of sources) {
            if (!(source instanceof Obj))
                argument('LayoutView.ExternalSetting entries must be objects.');
            const mode = source.get('View')?.getValue('System.Int32') ?? 1, hasFormula = source.containsKey('ViewFormulas') && source.get('ViewFormulas') !== null;
            if (mode === 2 && !hasFormula)
                argument('Calendar ExternalSetting.View=2 requires ViewFormulas.');
            if (mode !== 2 && hasFormula)
                argument('Calendar ExternalSetting.ViewFormulas is allowed only when View=2.');
        }
    }
    RejectInlineExternalFilters(type, settings) {
        if (type !== 100)
            return;
        let externalSettings;
        for (const property of settings.enumerateObject())
            if (ordinalIgnoreCaseKey(property.name) === 'EXTERNALSETTING') {
                externalSettings = property.value;
                break;
            }
        if (externalSettings?.valueKind !== 'Array')
            return;
        for (const setting of externalSettings.enumerateArray())
            if (setting.valueKind === 'Object')
                for (const property of setting.enumerateObject())
                    if (ordinalIgnoreCaseKey(property.name) === 'FILTER')
                        argument('Configure LayoutView.ExternalSetting[].Filter with data_filter_configure after the layout has been created or updated; do not supply it in settings.');
    }
    NormalizeCalendarColor(color) { if (color === null || color.get('background') === null)
        return; if (color.get('color') === null)
        color.set('color', this.String('#ffffff')); }
    CalendarColor() { const color = this.Object(); color.set('background', this.String('#1536F6')); color.set('color', this.String('#ffffff')); return color; }
    NormalizeCalendarColors(type, view) {
        if (type !== 100)
            return;
        const color = view.get('DefaultColor');
        this.NormalizeCalendarColor(color instanceof Obj ? color : null);
        const sources = view.get('ExternalSetting');
        if (sources instanceof Arr)
            for (const source of sources)
                if (source instanceof Obj) {
                    if (source.get('View') === null)
                        source.set('View', this.Integer(1));
                    if (source.get('DefaultColor') === null)
                        source.set('DefaultColor', this.CalendarColor());
                    const color = source.get('DefaultColor');
                    this.NormalizeCalendarColor(color instanceof Obj ? color : null);
                }
        const mappings = view.get('ColorClassSetting');
        if (!(mappings instanceof Arr))
            return;
        for (const item of mappings)
            if (item instanceof Obj) {
                const color = item.get('Color');
                this.NormalizeCalendarColor(color instanceof Obj ? color : null);
            }
    }
    ClearSampleFieldReferences(type, view, ext1) {
        const properties = type === 0 || type === 999 || type === 104 ? ['layout', 'sort', 'query', 'filter']
            : type === 100 ? ['Columns', 'ColorClass', 'ColorClassSetting', 'ExternalSetting', 'query', 'Filter']
                : type === 102 ? ['Columns', 'ColorClass', 'ColorClassSetting', 'query', 'Filter']
                    : type === 998 ? ['TitleField', 'ImageField', 'SummaryField', 'OtherField', 'Sort', 'query', 'Filter']
                        : type === 105 ? ['TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField', 'Sort', 'query', 'Filter'] : [];
        for (const property of properties)
            view.remove(property);
        for (const property of ['Url', 'TitleField', 'CoverField', 'CategoryField'])
            ext1.remove(property);
    }
    ApplyCreationDefaults(type, view, ext1) {
        const set = (name, value) => { if (view.get(name) === null)
            view.set(name, value()); };
        if (type === 100) {
            set('Scope', () => this.Integer(8));
            this.EnsureColumnDefault(view, 'Title');
            set('DefaultColor', () => this.CalendarColor());
            set('Hidden', () => this.Boolean(false));
            set('ExternalSetting', () => this.Array());
        }
        else if (type === 102) {
            set('Scope', () => this.Integer(1));
            this.EnsureColumnDefault(view, 'Title');
            set('DefaultColor', () => this.String('#2197f5'));
        }
        else if (type === 104) {
            if (ext1.get('IncludeUncategorized') === null)
                ext1.set('IncludeUncategorized', this.Boolean(true));
        }
        else if (type === 105) {
            set('Scope', () => this.String('month'));
            for (const name of ['Sort', 'Filter', 'query'])
                set(name, () => this.Array());
        }
        else if (type === 998) {
            set('Columns', () => this.Integer(2));
            set('Records', () => this.Integer(10));
            set('ImageSetting', () => { const image = this.Object(); image.set('Position', this.String('top')); image.set('Ratio', Value.create(0.5, types.double)); image.set('width', this.Integer(50)); return image; });
            set('SummaryLength', () => this.Integer(50));
            set('OtherFieldSplit', () => this.String('~~'));
            for (const name of ['Sort', 'Filter', 'query'])
                set(name, () => this.Array());
        }
    }
    EnsureColumnDefault(view, name) {
        const existing = view.get('Columns'), columns = existing instanceof Obj ? existing : this.Object();
        if (columns.get(name) === null)
            columns.set(name, this.String(name));
        view.set('Columns', columns);
    }
    NormalizeFieldReferences(type, view, ext1, fields, existingView, normalizeLayout, normalizeQuery, create, settings) {
        for (const property of ['sort', 'Sort']) {
            const sort = view.get(property);
            if ((create || settings.tryGetProperty(property) !== undefined) && sort instanceof Arr)
                for (const rule of sort)
                    if (rule instanceof Obj)
                        this.NormalizeFieldName(rule, 'SortName', fields);
        }
        const previousLayout = existingView?.tryGetProperty('layout');
        const previousColumns = previousLayout?.valueKind === 'Array' ? [...previousLayout.enumerateArray()] : [];
        const layout = view.get('layout');
        if (normalizeLayout && layout instanceof Arr)
            view.set('layout', this.Array([...layout].map((item, index) => {
                const retained = this.RetainUnresolvedColumn(item, fields, previousColumns, index);
                if (retained !== null)
                    return retained;
                const field = resolve(item, fields), previousIndex = previousColumns.findIndex(column => column.valueKind === 'Object'
                    && column.tryGetProperty('FieldName') !== undefined && column.getProperty('FieldName').getString() === field.FieldName);
                const previous = previousIndex >= 0 ? this.Parse(previousColumns[previousIndex]) : null;
                if (!(previous instanceof Obj))
                    return this.CreateLayoutField(field, item instanceof Obj ? item : null, index + 1);
                if (previousIndex !== index)
                    previous.set('Order', this.Integer(index + 1));
                if (item instanceof Obj)
                    for (const [name, value] of item)
                        if (name !== 'Type')
                            previous.set(name, value?.deepClone() ?? null);
                previous.set('Type', this.String(field.Type));
                return previous;
            })));
        const query = view.get('query');
        if (normalizeQuery && query instanceof Arr)
            view.set('query', this.Array([...query].map(item => this.CreateQueryField(resolve(item, fields)))));
        this.ValidateSortAndFilters(view, fields, create, settings);
        const properties = type === 998 ? ['TitleField', 'ImageField', 'SummaryField'] : type === 105 ? ['TaskNameField', 'StartDateField', 'EndDateField', 'GroupByField'] : type === 100 || type === 102 ? ['ColorClass'] : [];
        for (const property of properties)
            if (create || settings.tryGetProperty(property) !== undefined)
                this.NormalizeFieldName(view, property, fields);
        const columns = view.get('Columns');
        if ((type === 100 || type === 102) && (create || settings.tryGetProperty('Columns') !== undefined) && columns instanceof Obj)
            this.NormalizeFieldNameProperties(columns, type === 100 ? ['StartTime', 'EndTime', 'Title', 'Description'] : ['DateTime', 'SubTitle', 'Title', 'Description'], fields);
        for (const descriptor of ['TitleField', 'CoverField', 'CategoryField']) {
            if (create || settings.tryGetProperty('Ext1')?.tryGetProperty(descriptor) !== undefined)
                this.NormalizeFieldDescriptor(ext1, descriptor, fields);
        }
    }
    ValidateSortAndFilters(view, fields, create, settings) {
        for (const name of ['sort', 'Sort']) {
            const sort = view.get(name);
            if ((!create && settings.tryGetProperty(name) === undefined) || !(sort instanceof Arr))
                continue;
            if (sort.count > 2)
                argument(`LayoutView.${name} supports at most two entries: primary sort first and secondary sort second.`);
            for (const [index, item] of [...sort].entries()) {
                const fieldName = item instanceof Obj ? tryString(item.get('SortName')) : null;
                if (fieldName === null || isBuilderWhitespace(fieldName))
                    argument(`LayoutView.${name} entries require SortName.`);
                resolveName(fieldName, fields);
                const descending = item.get('SortByDesc');
                if (!(descending instanceof Value) || !descending.tryGetValue('System.Boolean').success)
                    argument(`LayoutView.${name}[${index}].SortByDesc must be a boolean (true or false), not a string.`);
            }
        }
        for (const name of ['filter', 'Filter']) {
            const filter = view.get(name);
            if ((!create && settings.tryGetProperty(name) === undefined) || !(filter instanceof Arr))
                continue;
            for (const item of filter) {
                const fieldName = item instanceof Obj ? tryString(item.get('left')) : null;
                if (fieldName === null)
                    argument(`LayoutView.${name} entries require left.`);
                resolveName(fieldName, fields);
                const condition = item;
                if (condition.get('op') === null)
                    argument(`LayoutView.${name} entries require op.`);
                condition.set('op', this.String(this.NormalizeFilterOperator(condition.get('op'))));
                if (condition.get('pre') === null)
                    condition.set('pre', this.String('and'));
                if (condition.get('key') === null)
                    condition.set('key', this.String(this.NewGuidString()));
            }
        }
    }
    NormalizeFilterOperator(value) {
        const text = string(value);
        if (text === null)
            argument('LayoutView filter op must be a string.');
        const source = trimBuilderWhitespace(text);
        const aliases = { eq: '0', equal: '0', lte: '1', lessorequal: '1', gte: '2', greaterorequal: '2', gt: '3', greaterthan: '3', lt: '4', lessthan: '4', ne: '5', notequal: '5', null: '6', notnull: '7', startswith: '8', in: '9', contains: '10' };
        const key = source.toLowerCase(), normalized = Object.hasOwn(aliases, key) ? aliases[key] : source;
        if (!['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].includes(normalized))
            argument(`LayoutView filter op '${source}' is not defined by the schema.`);
        return normalized;
    }
    FindFormulaTargets(view, ext1) {
        return [...this.FindNodeFormulaTargets(view, 'LayoutView', ''), ...this.FindNodeFormulaTargets(ext1, 'Ext1', '')];
    }
    *FindNodeFormulaTargets(node, root, pointer) {
        const requirement = node instanceof Value && pointer.endsWith('/ViewFormulas') ? tryString(node) : null;
        const direct = node instanceof Obj && pointer.endsWith('/ViewFormulas') ? node.get('formulaDirectSource') : null;
        if (requirement !== null && !isBuilderWhitespace(requirement))
            yield { Root: root, Pointer: pointer, Requirement: trimBuilderWhitespace(requirement), DirectSource: null };
        else if (direct instanceof Obj)
            yield { Root: root, Pointer: pointer, Requirement: null, DirectSource: this.Element(direct, 'context') };
        else if (node instanceof Obj)
            for (const [name, value] of node)
                yield* this.FindNodeFormulaTargets(value, root, `${pointer}/${name}`);
        else if (node instanceof Arr)
            for (let index = 0; index < node.count; index++)
                yield* this.FindNodeFormulaTargets(node.getAt(index), root, `${pointer}/${index}`);
    }
    NormalizeFieldName(parent, property, fields) {
        if (parent.get(property) !== null)
            parent.set(property, this.String(resolve(parent.get(property), fields).FieldName));
    }
    NormalizeFieldNameProperties(parent, properties, fields) { for (const property of properties)
        this.NormalizeFieldName(parent, property, fields); }
    NormalizeFieldDescriptor(parent, property, fields) {
        if (parent.get(property) === null)
            return;
        const field = resolve(parent.get(property), fields), descriptor = this.Object();
        descriptor.set('DisplayName', this.String(field.DisplayName));
        descriptor.set('FieldName', this.String(field.FieldName));
        descriptor.set('FieldID', this.String(field.FieldId));
        parent.set(property, descriptor);
    }
    CreateLayoutField(field, supplied, order) {
        const descriptor = createNativeDataListViewDescriptor(field, false, this.HashContext);
        descriptor.set('Show', supplied?.get('Show')?.deepClone() ?? this.Boolean(true));
        descriptor.set('Order', supplied?.get('Order')?.deepClone() ?? this.Integer(order));
        descriptor.set('Mobile', supplied?.get('Mobile')?.deepClone() ?? this.Integer(0));
        descriptor.set('News', supplied?.get('News')?.deepClone() ?? null);
        descriptor.set('Rules', this.Parse(field.Rules) ?? this.Object());
        return this.WithoutNulls(descriptor);
    }
    CreateQueryField(field) { return createNativeDataListViewDescriptor(field, true, this.HashContext); }
    RetainUnresolvedColumn(value, fields, previousColumns, index) {
        for (const [previousIndex, column] of previousColumns.entries()) {
            if (column.valueKind !== 'Object')
                continue;
            const name = column.tryGetProperty('FieldName');
            if (name === undefined)
                continue;
            const scalar = tryString(value), id = column.tryGetProperty('FieldID');
            const matches = value instanceof Value && scalar !== null && scalar === name.getString()
                || value instanceof Obj && (string(value.get('FieldName')) === name.getString() || id !== undefined && string(value.get('FieldID')) === id.getString());
            if (!matches || [...nativeListEnumerable(fields)].some(field => nativeListObject(field).FieldName === name.getString()))
                continue;
            const previous = nativeListObject(this.Parse(column)).asObject();
            if (value instanceof Obj && [...value].some(([key, node]) => !Node.deepEquals(previous.get(key), node)))
                return null;
            if (previousIndex !== index)
                previous.set('Order', this.Integer(index + 1));
            return previous;
        }
        return null;
    }
    ReplaceFormula(root, pointer, formula) {
        const parts = nativeListObject(pointer).split('/').filter(part => part.length !== 0);
        if (parts.length === 0)
            invalidData('Layout formula pointer is invalid.');
        let current = root;
        for (const part of parts.slice(0, -1)) {
            const position = current instanceof Arr ? this.Numbers.TryParseInt32(part) : null;
            const next = current instanceof Obj ? current.get(part) : current instanceof Arr && position !== null ? current.getAt(position) : null;
            if (next === null)
                invalidData('Layout formula target no longer exists.');
            current = next;
        }
        const last = parts[parts.length - 1];
        if (current instanceof Obj) {
            current.set(last, formula);
            if (last === 'right')
                current.set('showCus', this.Boolean(false));
            return;
        }
        const target = current instanceof Arr ? this.Numbers.TryParseInt32(last) : null;
        if (current instanceof Arr && target !== null) {
            current.setAt(target, formula);
            return;
        }
        invalidData('Layout formula target is invalid.');
    }
    WithoutNulls(value) { for (const key of [...value].filter(([, node]) => node === null).map(([key]) => key))
        value.remove(key); return value; }
}
