import { NativeDesignerClientToolOptions } from '../core/index.js';
import { NativeDesignerClientProtocolRegistry } from './native-designer-client-protocol-registry.js';
/** Complete Source DesignerClientToolServices. The platform supplies the actual single Default registry, retaining its identity. */
export class NativeDesignerClientToolServices {
    Store;
    Dispatcher;
    Protocols;
    Options;
    constructor(Store, Dispatcher, defaultProtocols, values = {}) {
        this.Store = Store;
        this.Dispatcher = Dispatcher;
        this.Protocols = values.Protocols === undefined ? defaultProtocols : values.Protocols;
        this.Options = values.Options === undefined ? new NativeDesignerClientToolOptions() : values.Options;
    }
}
