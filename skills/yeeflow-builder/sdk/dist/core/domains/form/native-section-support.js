import { NativeJsonDomNode as Node, NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../../native-json-dom.js';
import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
import { nativeFormDomNode, nativeFormDomView, nativeFormFindLocation, nativeFormFindById, nativeFormTraverse, NativeFormTreeVisitAction } from './native-node.js';
import { resolveNativeDataListFormField } from '../list/native-field-definition.js';
import { readNativeListAgentContextFrame } from '../list/native-context-frame.js';
import { NativeFormJsonPointer } from './native-json-pointer.js';
import { deserializeNativeJson } from '../../native-json-serializer.js';
import { nativeFormSectionContinuationType } from './section-continuation.js';
import { nativeFormControlPlacementJsonType } from './native-child-request.js';
export class NativeFormSectionContent {
    Title;
    Description;
    Controls;
    constructor(Title, Description, Controls) {
        this.Title = Title;
        this.Description = Description;
        this.Controls = Controls;
    }
    get IsEmpty() { return (this.Title === null || this.Title.length === 0) && (this.Description === null || this.Description.length === 0); }
}
function argument(message, parameter) { throw new NativeChildRuntimeError('ArgumentException', message + (parameter === undefined ? '' : ` (Parameter '${parameter}')`), null, parameter ?? null); }
function invalidData(message) { throw new NativeChildRuntimeError('InvalidDataException', message); }
function nullReference() { throw new NativeChildRuntimeError('NullReferenceException', 'Object reference not set to an instance of an object.'); }
function source(values) { if (values === null)
    throw new NativeChildRuntimeError('ArgumentNullException', "Value cannot be null. (Parameter 'source')", null, 'source'); return values; }
/** Every original pure FormAddSectionTool.Handler helper and Continuation placement helper. */
export class NativeFormSectionSupport {
    static SectionTemplatePath = 'samples/workflow/form/section-template.json';
    static GridTemplatePath = 'samples/control/flex_grid';
    static ContentLabel = 'content';
    static SectionContentAreaLabel = 'section_content_area';
    static SectionTitleTextLabel = 'section_title_text';
    static SectionTitleDescriptionLabel = 'section_title_description';
    static SectionTitleAreaLabel = 'section_title_area';
    static ContentCardWrapperLabels = ['content_card_wrapper', 'content_card_60_wrapper', 'content_card_40_wrapper'];
    static ParseContents(contents) {
        if (contents.valueKind !== 'Array' || contents.getArrayLength() === 0)
            argument('contents must be a non-empty JSON array.', 'contents');
        const result = [];
        for (const item of contents.enumerateArray()) {
            if (item.valueKind === 'Null') {
                result.push(null);
                continue;
            }
            if (item.valueKind !== 'Object')
                argument('Each contents item must be null or an object.', 'contents');
            const Title = this.ReadOptionalString(item, 'title'), Description = this.ReadOptionalString(item, 'description'), controls = item.tryGetProperty('controls');
            if (controls?.valueKind !== 'Array')
                argument('Each contents object must contain a controls array.', 'contents');
            result.push(new NativeFormSectionContent(Title, Description, [...controls.enumerateArray()].map(control => control.clone())));
        }
        return result;
    }
    static ConfigureHeader(column, content) {
        const titleArea = nativeFormFindLocation(nativeFormDomView(column), control => this.HasStringValue(nativeFormDomNode(control).asObject(), 'nv_label', this.SectionTitleAreaLabel));
        if (content === null || content.IsEmpty) {
            const siblings = nativeFormDomNode(titleArea?.siblings ?? null);
            if (siblings instanceof Arr)
                siblings.removeAt(titleArea.index);
            return;
        }
        const root = nativeFormDomNode(titleArea?.control ?? null) ?? null;
        this.SetHeadingTitleValue(this.FindControlByLabel(root, this.SectionTitleTextLabel), content.Title);
        this.SetHeadingTitleValue(this.FindControlByLabel(root, this.SectionTitleDescriptionLabel), content.Description);
    }
    static FindContentCardColumns(root) {
        const columns = [];
        nativeFormTraverse(nativeFormDomView(root), control => {
            const object = nativeFormDomNode(control).asObject(), label = object.get('nv_label');
            if (label instanceof Val) {
                const text = label.tryGetValue(nativeJsonDomTypes.string);
                if (text.success && this.ContentCardWrapperLabels.includes(text.value))
                    columns.push(object);
            }
            return { action: NativeFormTreeVisitAction.Continue };
        });
        return columns;
    }
    static FindRequiredControl(root, label, description) {
        return this.FindControlByLabel(root, label) ?? invalidData(`Section column must contain a ${description}.`);
    }
    static FindContent(definition) {
        const location = nativeFormFindLocation(nativeFormDomView(definition.get('formdef')), control => {
            const object = nativeFormDomNode(control).asObject();
            return this.HasStringValue(object, 'type', 'container') && this.HasStringValue(object, 'nv_label', this.ContentLabel);
        });
        return (nativeFormDomNode(location?.control ?? null) ?? null);
    }
    static SingleOrDefault(values, predicate) {
        let found = null;
        for (const value of values)
            if (value instanceof Obj && predicate(value)) {
                if (found !== null)
                    throw new NativeChildRuntimeError('InvalidOperationException', 'Sequence contains more than one matching element');
                found = value;
            }
        return found;
    }
    static FindSectionByKey(sectionChildren, sectionKey) { return this.SingleOrDefault(sectionChildren, section => this.HasStringValue(section, 'nv_label', sectionKey)); }
    static FindDirectChildByType(parent, type) {
        const children = parent.get('children')?.asArray();
        return children === undefined ? null : this.SingleOrDefault(children, child => this.HasStringValue(child, 'type', type));
    }
    static FindControlByLabel(root, label) {
        return (nativeFormDomNode(nativeFormFindLocation(nativeFormDomView(root), control => this.HasStringValue(nativeFormDomNode(control).asObject(), 'nv_label', label))?.control ?? null) ?? null);
    }
    static ReadControlNavigationLabel(control) {
        const label = control.tryGetProperty('nv_label');
        return label?.valueKind === 'String' && !isBuilderWhitespace(label.getString()) ? trimBuilderWhitespace(label.getString()) : null;
    }
    static ValidateSectionKey(sectionKey) {
        if (sectionKey === null)
            return;
        if (!sectionKey.startsWith('section_') || sectionKey.length === 8 || [...sectionKey].some(char => !/^[A-Za-z0-9_]$/.test(char)))
            argument('sectionKey must use the format section_xxx_xxx.', 'sectionKey');
    }
    static SetHeadingTitleValue(control, value) {
        const title = control?.get('attrs')?.get('headc')?.get('title');
        if (title instanceof Obj)
            title.set('value', Val.create(value, nativeJsonDomTypes.string));
    }
    static ReadControlType(control) {
        const type = control.tryGetProperty('type');
        if (type?.valueKind !== 'String' || isBuilderWhitespace(type.getString()))
            argument('Each control must specify a non-empty type.', 'control');
        return trimBuilderWhitespace(type.getString());
    }
    static HasFieldReference(control) { const field = control.tryGetProperty('field'); return field?.valueKind === 'String' && !isBuilderWhitespace(field.getString()); }
    static TryGetListFrame(scope) {
        if (scope === null)
            nullReference();
        const frames = source(scope.Frames);
        let frame = null;
        for (const item of frames)
            if ((item ?? nullReference()).Kind === 'datalist')
                frame = item;
        return frame?.Data === null || frame === null ? null : readNativeListAgentContextFrame(frame.Data.getRawText());
    }
    static ResolveListField(definition, listFrame) {
        const field = definition.tryGetProperty('field');
        if (field?.valueKind !== 'String')
            argument('A workflow form list field requires a field reference.');
        if (listFrame === null)
            throw new NativeChildRuntimeError('InvalidOperationException', 'A workflow form list field requires a datalist Context Frame.');
        return resolveNativeDataListFormField(listFrame.Fields, field.getString());
    }
    static ApplyListFieldOverrides(control, definition, hashContext) {
        const properties = definition.tryGetProperty('properties');
        if (properties === undefined)
            return;
        if (properties.valueKind !== 'Array')
            argument('Control properties must be an array.');
        for (const property of properties.enumerateArray()) {
            const path = property.tryGetProperty('path');
            if (path?.valueKind !== 'String')
                argument('List field properties must specify path and value; delegated requirements are not supported.');
            const value = property.tryGetProperty('value');
            if (value === undefined || property.tryGetProperty('requirement') !== undefined)
                argument('List field properties must specify path and value; delegated requirements are not supported.');
            const targetPath = path.getString();
            if (['/id', '/type', '/isListControl', '/identifier', '/InternalName', '/fieldID', '/binding'].includes(targetPath))
                argument(`List field property '${targetPath}' cannot override field identity metadata.`);
            NativeFormJsonPointer.Set(control, targetPath, Node.parse(value.getRawText(), undefined, {}, hashContext));
        }
    }
    static IsFullRowControlType(type) { return ['list', 'collection', 'comments', 'kanban', 'table-v2', 'textarea', 'richtext'].includes(type); }
    static ReadOptionalString(value, propertyName) { const property = value.tryGetProperty(propertyName); return property?.valueKind === 'String' ? trimBuilderWhitespace(property.getString() ?? '') : ''; }
    static ReadRequiredId(value, description) {
        const id = value.get('id'), text = id instanceof Val ? id.tryGetValue(nativeJsonDomTypes.string) : null;
        return text?.success && typeof text.value === 'string' && !isBuilderWhitespace(text.value) ? text.value : invalidData(`${description} must contain a non-empty id.`);
    }
    static HasStringValue(node, propertyName, expected) {
        const property = node.get(propertyName), value = property instanceof Val ? property.tryGetValue(nativeJsonDomTypes.string) : null;
        return value?.success === true && value.value === expected;
    }
    static ReadContinuationState(value) {
        return deserializeNativeJson(value.getRawText(), nativeFormSectionContinuationType, 'context') ?? invalidData('Section continuation state is invalid.');
    }
    static ReadPlacement(value) {
        return deserializeNativeJson(value.getRawText(), nativeFormControlPlacementJsonType, 'context') ?? invalidData('Delegated control placement data is invalid.');
    }
    static ResolveInsertionIndex(children, placed, placement) {
        const next = [...source(placed)].filter(item => (item ?? nullReference()).ParentControlId === placement.ParentControlId && item.DisplayIndex > placement.DisplayIndex).sort((a, b) => a.DisplayIndex - b.DisplayIndex)[0];
        if (next != null && this.FindDirectChildIndex(children, next.Id) >= 0)
            return this.FindDirectChildIndex(children, next.Id);
        const previous = [...source(placed)].filter(item => (item ?? nullReference()).ParentControlId === placement.ParentControlId && item.DisplayIndex < placement.DisplayIndex).sort((a, b) => b.DisplayIndex - a.DisplayIndex)[0];
        if (previous != null && this.FindDirectChildIndex(children, previous.Id) >= 0)
            return this.FindDirectChildIndex(children, previous.Id) + 1;
        return children.count;
    }
    static FindDirectChildIndex(children, id) { const location = nativeFormFindById(nativeFormDomView(children), id); return location?.parent === undefined && location !== undefined ? location.index : -1; }
}
