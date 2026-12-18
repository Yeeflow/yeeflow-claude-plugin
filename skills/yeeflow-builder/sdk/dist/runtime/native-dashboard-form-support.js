import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../contracts/text.js';
import { NativeJsonDomNode as Node, NativeJsonDomObject as ObjectNode, NativeJsonDomValue as Value, nativeJsonDomTypes, readNativeFormDefinition, projectNativeFormRoots, findNativeFormControlLocation, nativeFormFindLocation, nativeFormDomView, nativeFormDomNode, nativeListObject as n } from '../core/index.js';
import { NativeDashboardAgentState, createNativeDashboardContextType } from './native-dashboard-context.js';
import { NativeSampleJsonIdRegenerator } from './native-sample-json-id-regenerator.js';
/** Entire original DashboardFormSupport. Catalog and default Node serialization are actual shared operations. */
export class NativeDashboardFormSupport {
    Bindings;
    static FormSamplePath = 'samples/dashboard/form/default.json';
    static FormSampleIndexPath = 'samples/dashboard/form/index.json';
    static LayoutSampleIndexPath = 'samples/dashboard/layout/index.json';
    static FormSchemaPath = 'schemas/dashboard/form/schema.json';
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    static async InitializeAsync(resourceCatalog, title, description, serialization, hashContext, cancellationToken) {
        const sample = await resourceCatalog.GetAsync(this.FormSamplePath, ['dashboard/form'], cancellationToken);
        if (sample === null)
            return null;
        const definition = Node.parse(sample.Content, undefined, {}, hashContext)?.asObject()
            ?? (() => { throw new NativeChildRuntimeError('InvalidDataException', 'Dashboard Form sample must contain a JSON object.'); })();
        NativeSampleJsonIdRegenerator.RegenerateIds(definition);
        definition.set('title', Value.create(title, nativeJsonDomTypes.string));
        this.SetHeadingValue(definition, 'page_title_text', title);
        this.SetHeadingValue(definition, 'page_title_description', description === null ? '' : trimBuilderWhitespace(description));
        return serialization.SerializeDefaultNodeToElement(definition);
    }
    static GetControlsSummary(definition, hashContext) { return projectNativeFormRoots(readNativeFormDefinition(definition, 'Dashboard Form', hashContext).Controls); }
    static NeedsInitialization(definition) {
        if (definition.valueKind === 'Null' || definition.valueKind === 'Undefined')
            return true;
        if (definition.valueKind !== 'Object')
            return false;
        const children = definition.tryGetProperty('children');
        return children === undefined || children.valueKind === 'Null' || children.valueKind === 'Array' && children.getArrayLength() === 0;
    }
    static SetHeadingValue(definition, label, value) {
        const location = nativeFormFindLocation(nativeFormDomView(definition), control => {
            const labelNode = nativeFormDomNode(control.get('nv_label'));
            return labelNode?.getValue(nativeJsonDomTypes.string) === label;
        });
        if (location === undefined)
            return;
        const heading = n(nativeFormDomNode(location.control)).asObject(), attrs = heading.get('attrs');
        if (!(attrs instanceof ObjectNode))
            return;
        const headc = attrs.get('headc');
        if (!(headc instanceof ObjectNode))
            return;
        const title = headc.get('title');
        if (title instanceof ObjectNode && title.containsKey('value'))
            title.set('value', Value.create(value, nativeJsonDomTypes.string));
    }
    Read() {
        const context = this.Bindings.AgentContext.GetRequired(createNativeDashboardContextType(this.Bindings.Context));
        const state = context.State.Definition ?? (() => { throw new NativeChildRuntimeError('InvalidOperationException', 'Dashboard form definition must be initialized before this operation.'); })();
        const value = readNativeFormDefinition(state, 'Dashboard Form', this.Bindings.JsonDomHashContext);
        return { Definition: value.Definition, Roots: value.Controls };
    }
    SaveAsync(definition, cancellationToken) {
        return this.Bindings.AgentContext.UpdateStateAsync(createNativeDashboardContextType(this.Bindings.Context), current => {
            if (current.State.Definition === null)
                throw new NativeChildRuntimeError('InvalidOperationException', 'Dashboard LayoutView must be initialized before editing its Form.');
            return new NativeDashboardAgentState({ ...current.State, Definition: this.Bindings.SerializeDefaultNodeToElement(definition) });
        }, cancellationToken);
    }
    static ReadId(control) {
        const value = n(control).get('id');
        if (value instanceof Value) {
            const id = value.tryGetValue(nativeJsonDomTypes.string);
            if (id.success && id.value !== null && !isBuilderWhitespace(id.value))
                return id.value;
        }
        throw new NativeChildRuntimeError('InvalidDataException', 'Dashboard controls must contain a non-empty id.');
    }
    static Find(definition, controlId) {
        const location = findNativeFormControlLocation(definition, controlId);
        return location === undefined ? null : n(nativeFormDomNode(location.control)).asObject();
    }
}
