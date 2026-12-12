/**
 * @param {HTMLElement} root The element with the `splitter` class.
 * @param {{ step?: number }} [options] `step`: how far an arrow key moves the handle, in percent. 5 by default.
 * @returns {(() => void) & { value: number }} Removes everything the behavior added. Its `value` is the
 *   first pane's size, in percent.
 */
export function splitter(root: HTMLElement, { step }?: {
    step?: number;
}): (() => void) & {
    value: number;
};
