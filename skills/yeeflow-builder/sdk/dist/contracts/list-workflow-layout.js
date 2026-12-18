import { deepFreeze } from './values.js';
/** Two-event layout from the user's manually saved Type1 workflow (2026-11-09).
 * Event diameter is also 60 in the local Flowcraft StartEvent/StopEvent stencils.
 * This is layout data only; no node properties or business behavior are copied.
 */
export const listWorkflowInitialLayout = deepFreeze({
    StartNoneEvent: { x: 200, y: 200 },
    EndNoneEvent: { x: 465, y: 200 },
    graphposition: { x: 200, y: 200, width: 475, height: 60 },
    eventDiameter: 60
});
