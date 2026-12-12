/**
 * @param {HTMLElement} root The element with the `scroll-area` class.
 * @returns {(() => void) & { value: boolean }} Removes the listeners and the observers, and gives the
 *   `scroll-area-latest` buttons back the `hidden` they had. Its `value` is whether the region follows.
 */
export function follow(root: HTMLElement): (() => void) & {
    value: boolean;
};
