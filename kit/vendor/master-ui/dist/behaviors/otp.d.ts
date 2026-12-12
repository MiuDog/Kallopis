/**
 * @param {HTMLElement} root The element with the `otp` class.
 * @param {{ pattern?: RegExp }} [options] `pattern`: what one character must match. By default the `pattern`
 * attribute of the first slot, and a digit when it has none.
 * @returns {(() => void) & { value: string }} Removes the listeners and gives the slots their `maxlength`
 *   back. Its `value` is the code so far.
 */
export function otp(root: HTMLElement, options?: {
    pattern?: RegExp;
}): (() => void) & {
    value: string;
};
