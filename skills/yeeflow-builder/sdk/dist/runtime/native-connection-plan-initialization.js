import { NativeConnectionPlanSelection, nativeListObject as n } from '../core/index.js';
import { NativeChildRuntimeError } from '../contracts/native-child-error.js';
import { NativeDesignPlanAgentState } from './native-design-plan-agent-context.js';
const invalid = (message) => { throw new NativeChildRuntimeError('InvalidDataException', message); };
/** Entire original ConnectionPlanInitialization.PrepareAsync; no initializer or baseline success callback. */
export class NativeConnectionPlanInitialization {
    Bindings;
    constructor(Bindings) {
        this.Bindings = Bindings;
    }
    async PrepareAsync(context, ct) {
        const b = this.Bindings;
        if (n(b.Tools.RequiredAgentContext(context).State).ConnectionSelection !== null)
            return;
        const tree = await b.Tools.LoadAsync(context, ct), node = b.Tools.Current(context, tree);
        const baseline = await b.Business.BaselineAsync(context, tree, node, b.ConnectionType, ct);
        if (n(node.Contract).DeleteConnection) {
            if (baseline === null || node.Contract.ConnectionType !== null)
                invalid('Connection deletion requires an existing baseline and no creation Type.');
            await n(context.AgentContext).UpdateStateAsync(b.Tools.Bindings.AgentContextType, current => new NativeDesignPlanAgentState({ ...n(current.State), ConnectionSelection: new NativeConnectionPlanSelection(n(baseline).Type, [], true) }), ct);
            return;
        }
        const declaredType = n(node.Contract).ConnectionType;
        if (baseline !== null && declaredType !== null && baseline.Type !== declaredType)
            invalid('The upstream Connection Type conflicts with the immutable baseline Type.');
        const type = baseline?.Type ?? declaredType ?? invalid('Connection creation requires a fixed Type in the upstream plan before planning Config.');
        const schema = await b.ConfigSchema.LoadAsync(context, type, ct);
        await n(context.AgentContext).UpdateStateAsync(b.Tools.Bindings.AgentContextType, current => new NativeDesignPlanAgentState({ ...n(current.State), ConnectionSelection: new NativeConnectionPlanSelection(type, schema.Resources) }), ct);
    }
}
