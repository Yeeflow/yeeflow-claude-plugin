import { NativeJsonElement } from '../contracts/native-json-element.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeControlQueryFormulaSupportCore, nativeControlSortingBindingFrameKind, nativeControlSortingProducerContextJsonType, readNativeFormulaDashboardFrame, nativeListObject as n, nativeListEnumerable as source, mapNativeListSequence as select, tryParseNativeCurrentCultureInt32 } from '../core/index.js';
import { NativeDashboardAgentContext } from './native-dashboard-context.js';
import { NativeWorkflowControlAgentContext } from './native-control-context.js';
import { NativeWorkflowCollectionControlAgentContext } from './native-specialized-control-context.js';
import { NativeFormControlBuildSupport } from './native-form-control-build-support.js';
import { nativeContextFrameData } from './native-context-scope.js';
function argument(message) { throw new NativeChildRuntimeError('ArgumentException', message); }
/** All remaining ControlQueryFormulaSupport Source members, with its existing complete CreateSortingBindingsFrame owner reused. */
export class NativeControlQueryFormulaSupport {
    Core;
    BuildSupport;
    Primitives;
    constructor(Core, BuildSupport, Primitives) {
        this.Core = Core;
        this.BuildSupport = BuildSupport;
        this.Primitives = Primitives;
    }
    ValidateSorting(context, control, expression) {
        const id = this.Core.ValidateSortingReference(control, expression), scope = this.Primitives.ScopedRequirements(n(n(n(context).AgentContext).Current).RequirementsObject)?.ContextScope ?? null;
        const dashboard = scope === null ? null : this.Primitives.LastOrDefaultFrame(scope.Frames, frame => n(frame).Kind === NativeDashboardAgentContext.FrameKind);
        const bindings = dashboard === null ? null : readNativeFormulaDashboardFrame(dashboard)?.SortingBindings ?? null;
        const producerFrame = scope === null ? null : this.Primitives.LastOrDefaultFrame(scope.Frames, frame => n(frame).Kind === nativeControlSortingBindingFrameKind);
        const producer = producerFrame === null ? null : nativeContextFrameData(producerFrame, nativeControlSortingProducerContextJsonType);
        this.Core.ValidateSortingConfirmation(id, producer, bindings);
    }
    CreateSortingBindingsFrame(form) { return this.BuildSupport.CreateSortingBindingsFrame(form); }
    async BuildFullTextAsync(context, control, fields, expression, ct) {
        const controlType = n(control).get('type')?.toString();
        if (controlType !== 'data-list' && controlType !== 'collection')
            argument('Only data-list and collection support fulltext.');
        const listId = this.Core.RequireSource(control), list = n(n(n(control.get('attrs')).get('data')).get('list'));
        let sourceType = tryParseNativeCurrentCultureInt32(list.get('Type')?.toString() ?? null, this.BuildSupport.Bindings.CurrentCulture), sourceFields = null;
        const lists = n(n(context).HostServices).DataLists;
        if (lists !== null)
            try {
                const metadata = await lists.GetDataListMetadataAsync(listId, ct);
                if (metadata !== null) {
                    if (metadata.ListId !== listId)
                        argument('Full-text source metadata belongs to another list.');
                    sourceType = metadata.Type;
                    sourceFields = [...select(source(metadata.Fields), field => n(field).FieldName)];
                }
            }
            catch (error) {
                if (!this.Primitives.IsNotSupportedException(error))
                    throw error;
            }
        const current = n(context.AgentContext).Current;
        const intent = current instanceof NativeWorkflowControlAgentContext ? n(current.Requirements).ControlIntent
            : current instanceof NativeWorkflowCollectionControlAgentContext ? n(current.Requirements).ControlIntent : new NativeJsonElement();
        if (sourceFields === null && intent.valueKind === 'Object') {
            const dataContext = intent.tryGetProperty('dataContext');
            if (dataContext !== undefined) {
                const sourceData = this.Core.ReadQuerySource(dataContext);
                if ((sourceData?.ListID ?? null) === listId) {
                    sourceFields = sourceData.Fields === null ? null : [...select(source(sourceData.Fields), field => n(field).FieldName)];
                    sourceType = sourceData.Type ?? sourceType;
                }
            }
        }
        return this.Core.BuildFullText(fields, expression, sourceType, sourceFields);
    }
}
