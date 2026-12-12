/**
 * @param {HTMLElement} root The element with the `tabs` class and `role="tablist"`.
 * @param {{ searchable?: boolean }} [options] Let the browser find and reveal text in inactive panels.
 * @returns {(() => void) & { value: string | null }} Removes the listeners and gives every tab back the
 *   `tabindex` it had. Its `value` is what the selected tab stands for.
 */
export function tabs(root: HTMLElement, { searchable }?: {
    searchable?: boolean;
}): (() => void) & {
    value: string | null;
};
