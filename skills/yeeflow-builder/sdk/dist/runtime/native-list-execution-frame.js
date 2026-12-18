import { NativeDesignPlanExecutionFrame, nativeDesignPlanExecutionFrameJsonType, nativeListObject as n, nativeListEnumerable } from '../core/index.js';
import { nativeContextFrameData } from './native-context-scope.js';
/** Original Frames.LastOrDefault(predicate)?.GetData<DesignPlanExecutionFrame>. */
export function readNativeListDesignPlanExecutionFrame(scope) {
    const frames = n(scope).Frames;
    nativeListEnumerable(frames);
    for (let index = frames.length - 1; index >= 0; index--) {
        const frame = n(frames[index]);
        if (frame.Kind === NativeDesignPlanExecutionFrame.Kind)
            return nativeContextFrameData(frame, nativeDesignPlanExecutionFrameJsonType);
    }
    return null;
}
