/**
 * @param {HTMLElement} root The element with the `wheel` class.
 * @returns {(() => void) & { value: string[] }} Removes everything the behavior added. Its `value` is the
 *   value of each column.
 */
export function wheel(root: HTMLElement): (() => void) & {
    value: string[];
};
