/**
 * @param {HTMLElement} root The element with the `listbox` class and `role="listbox"`, focusable with `tabindex="0"`.
 * @returns {(() => void) & { value: string | string[] | null }} Removes everything the behavior added. Its
 *   `value` is what is chosen.
 */
export function listbox(root: HTMLElement): (() => void) & {
    value: string | string[] | null;
};
