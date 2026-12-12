/**
 * @param {HTMLElement} root The element with the `editable` class.
 * @param {{ blur?: 'save' | 'cancel' }} [options] `blur`: what leaving the field does. `'save'` by default.
 * @returns {(() => void) & { value: string, edit: () => void }} Removes everything the behavior added. Its
 *   `value` is the saved value; `edit()` opens the field.
 */
export function editable(root: HTMLElement, { blur }?: {
    blur?: "save" | "cancel";
}): (() => void) & {
    value: string;
    edit: () => void;
};
