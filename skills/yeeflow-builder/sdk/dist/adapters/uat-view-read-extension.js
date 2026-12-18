import { deepFreeze } from '../contracts/values.js';
import extension from '../contracts/uat-view-read-extension.generated.js';
/** Explicit complete-layout reads retain the historical four-tool contract. */
export const UAT_VIEW_READ_EXTENSION = deepFreeze(extension);
