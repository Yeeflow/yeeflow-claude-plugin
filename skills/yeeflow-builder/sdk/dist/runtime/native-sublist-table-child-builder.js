import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeJsonDomObject as Obj, NativeJsonDomArray as Arr, NativeJsonDomValue as Val, nativeJsonDomTypes } from '../core/index.js';
import { nativeListObject as n } from '../core/index.js';
import { requireNativeSublistObject as requireObject } from '../core/index.js';
import { readNativeSublistEnum as readEnum, readNativeSublistString as readString, readRequiredNativeSublistString as readRequiredString, readRequiredNativeSublistNodeString as readNode, nativeSublistDeviceValue as deviceValue, throwNativeSublistArgument as argument, throwNativeSublistInvalidData as invalid } from '../core/index.js';
import { applyNativeControlToolOverrides } from '../core/index.js';
import { createNativeControlToolDeviceValue } from '../core/index.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
import { createNativeSublistCapturedSupport } from './native-sublist-tool-bindings.js';
const displayTypes = ['container', 'flex_grid', 'dropbar', 'heading', 'text-editor', 'picture', 'line', 'gap', 'action_button', 'icon', 'icon_list', 'alert', 'qrcode', 'barcode', 'list-qrcode', 'video-player', 'embed', 'document-embed'];
const containerTypes = new Set(['container', 'flex_grid', 'dropbar']);
const emptyProperties = new NativeJsonElement('[]');
const str = (value) => Val.create(value, nativeJsonDomTypes.string);
/** Every original SublistTableChildBuilder member, including automatic layout and nested field/control restrictions. */
export class NativeSublistTableChildBuilder {
    ResourceCatalog;
    Bindings;
    support;
    constructor(ResourceCatalog, Bindings) {
        this.ResourceCatalog = ResourceCatalog;
        this.Bindings = Bindings;
        this.support = createNativeSublistCapturedSupport(ResourceCatalog, Bindings);
    }
    Object() { return new Obj(undefined, undefined, this.Bindings.HashContext); }
    async BuildContentAsync(requests, fields, parentId, ct) {
        if (requests.valueKind !== 'Array' || requests.getArrayLength() === 0)
            argument('Composition children must be a non-empty array.');
        const layout = this.RequiresAutomaticLayout(requests) ? await this.CreateAutomaticLayoutAsync(parentId, ct) : null;
        const childParentId = layout?.get('id')?.getValue(nativeJsonDomTypes.string) ?? parentId, content = new Arr();
        for (const request of requests.enumerateArray())
            content.add(await this.BuildChildAsync(request, fields, childParentId, 1, ct));
        if (layout === null)
            return content;
        layout.set('children', content);
        return new Arr([layout]);
    }
    async CreateAutomaticLayoutAsync(parentId, ct) {
        const layout = await this.support.LoadDefaultControlSampleAsync('flex_grid', ct);
        NativeSampleJsonIdRegenerator.RegenerateIds(layout);
        layout.set('displayLabel', deviceValue(false));
        const attrs = requireObject(layout, 'attrs');
        attrs.set('parent', str(parentId));
        attrs.set('direction', createNativeControlToolDeviceValue(n(str('column'))));
        attrs.set('columns', this.CreateSingleColumnTracks());
        return layout;
    }
    CreateSingleColumnTracks() { const tracks = this.Object(); for (const device of ['1', '2', '3'])
        tracks.set(device, this.CreateTrackSet()); return tracks; }
    CreateTrackSet() {
        const tracks = this.Object(), list = new Arr(), item = this.Object();
        item.set('value', Val.create(1, nativeJsonDomTypes.int32));
        item.set('unit', str('fr'));
        list.add(item);
        tracks.set('list', list);
        const last = this.Object();
        last.set('value', Val.create(1, nativeJsonDomTypes.int32));
        last.set('unit', str('fr'));
        tracks.set('last', last);
        return tracks;
    }
    RequiresAutomaticLayout(children) {
        if (children.getArrayLength() < 2)
            return false;
        for (const child of children.enumerateArray()) {
            if (child.valueKind !== 'Object')
                continue;
            const kind = child.tryGetProperty('kind');
            if (kind === undefined || kind.getString() !== 'control')
                continue;
            const type = child.tryGetProperty('type');
            if (type === undefined)
                continue;
            if (containerTypes.has(type.getString() ?? ''))
                return false;
        }
        return true;
    }
    async BuildChildAsync(request, fieldControls, parentId, depth, ct) {
        if (depth > 8)
            invalid('A Sublist table-column child subtree cannot exceed 8 levels.');
        if (request.valueKind !== 'Object')
            argument('Each table-column child must be an object.', 'request');
        const kind = readEnum(request.getProperty('kind'), 'kind', ['field', 'control']);
        let child;
        if (kind === 'field') {
            if (request.tryGetProperty('type') !== undefined)
                argument('A field child cannot specify type.', 'request');
            const field = readRequiredString(request, 'field'), template = n(fieldControls).TryGetValue(field);
            if (!template.found)
                argument(`Sublist field '${field}' does not exist or has no editor control.`, 'request');
            child = n(template.value).deepClone().asObject();
            child.set('displayLabel', deviceValue(false));
        }
        else {
            if (request.tryGetProperty('field') !== undefined)
                argument('A control child cannot specify field.', 'request');
            const type = readEnum(request.getProperty('type'), 'type', displayTypes);
            let properties = request.tryGetProperty('properties') ?? emptyProperties;
            properties = this.Bindings.ChildBuildPolicy.PrepareOverrides(type, request, properties);
            const contract = await this.support.LoadControlToolContractAsync(type, ct);
            child = await this.support.LoadDefaultControlSampleAsync(type, ct);
            NativeSampleJsonIdRegenerator.RegenerateIds(child);
            this.Bindings.ChildBuildPolicy.ValidateRequiredProperties(type, child, properties, contract);
            applyNativeControlToolOverrides(child, properties, contract, false, true, this.support.Bindings.CurrentCulture, this.support.Bindings.Normalization, this.Bindings.HashContext);
            if (type === 'action_button') {
                const attrs = requireObject(child, 'attrs');
                attrs.set('action-type', null);
                attrs.set('control_action', null);
            }
        }
        const label = request.tryGetProperty('label');
        if (label !== undefined)
            child.set('label', str(readString(label, 'label')));
        requireObject(child, 'attrs').set('parent', str(parentId));
        const nested = request.tryGetProperty('children');
        if (nested !== undefined) {
            if (kind !== 'control' || !containerTypes.has(child.get('type')?.getValue(nativeJsonDomTypes.string) ?? ''))
                argument('Only container, flex_grid, and dropbar control children can contain nested table-column children.', 'request');
            if (nested.valueKind !== 'Array' || nested.getArrayLength() === 0)
                argument('Nested table-column children must be a non-empty array.', 'request');
            const candidate = child.get('children'), children = candidate instanceof Arr ? candidate : new Arr();
            child.set('children', children);
            const childId = readNode(child, 'id');
            for (const nestedRequest of nested.enumerateArray())
                children.add(await this.BuildChildAsync(nestedRequest, fieldControls, childId, (depth + 1) | 0, ct));
        }
        return child;
    }
}
