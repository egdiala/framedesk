/** Server-enforced limits for content metadata. */
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 500;
/**
 * The title input accepts a little more than the limit, so a long paste is visible and the
 * error explains it, instead of the browser silently cutting the text off.
 */
export const TITLE_INPUT_MAX = TITLE_MAX + 20;
