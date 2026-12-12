/**
 * @param {HTMLElement} root The element with the `compare` class.
 * @returns {(() => void) & { value: number }} Removes the listener; the `--compare-position` it wrote stays, so
 *   the line does not jump back. Its `value` is the range input's number.
 */
export function compare(root: HTMLElement): (() => void) & {
    value: number;
};
