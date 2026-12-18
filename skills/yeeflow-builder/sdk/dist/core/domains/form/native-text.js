import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
export const trimNativeFormText = trimBuilderWhitespace;
export const hasNativeFormText = (value) => typeof value === 'string' && !isBuilderWhitespace(value);
