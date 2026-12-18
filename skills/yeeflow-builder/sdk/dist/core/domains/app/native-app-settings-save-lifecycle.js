import { NativeChildRuntimeError } from '../../../contracts/native-child-error.js';
import { nativeAppSettingsSaveOperationJsonType } from './native-app-settings-save-operation.js';
/** Complete AppSettingsSaveLifecycle.cs outcome record; PreparedBatch retains its existing sole owner. */
export class NativeAppSettingsSaveOutcome {
    Operation;
    Replayed;
    constructor(Operation, Replayed) {
        this.Operation = Operation;
        this.Replayed = Replayed;
    }
}
export const nativeAppSettingsSaveOutcomeJsonType = { kind: 'object',
    name: 'Akmii.AIBuilder.Engine.Execution.AppSettingsSaveOutcome', constructorParameters: true, members: [
        { name: 'Operation', type: nativeAppSettingsSaveOperationJsonType }, { name: 'Replayed', type: { kind: 'boolean' } },
    ] };
/** Original sealed exception's constructor, own Code getter and original inner exception identity.
 * Inherited CLR Exception metadata/stack/printing remain the shared runtime exception binding. */
export class NativeAppSettingsSaveException extends NativeChildRuntimeError {
    Code;
    InnerException;
    constructor(Code, message, InnerException = null) {
        super('AppSettingsSaveException', message, Code);
        this.Code = Code;
        this.InnerException = InnerException;
    }
}
