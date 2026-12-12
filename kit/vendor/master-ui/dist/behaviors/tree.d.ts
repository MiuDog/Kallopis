/**
 * @typedef {object} TreeOptions
 * @property {boolean} [rename] Whether F2 turns the label of the row in focus into a field. False by default.
 * @property {(label: string) => string} [renameLabel] The accessible name of that field. `Rename <label>` by default.
 */
/**
 * @param {HTMLElement} root The element with the `tree` class.
 * @param {TreeOptions} [options]
 * @returns {(() => void) & { value: string | string[] | null, edit: (item: HTMLElement) => boolean }} Removes
 *   the listeners and gives every row back the `tabindex` it had. Its `value` is what the selected row stands
 *   for, or the list of the selected rows or the checked leaves; `edit(row)` renames a row in place and says
 *   whether it could.
 */
export function tree(root: HTMLElement, { rename, renameLabel }?: TreeOptions): (() => void) & {
    value: string | string[] | null;
    edit: (item: HTMLElement) => boolean;
};
export type TreeOptions = {
    /**
     * Whether F2 turns the label of the row in focus into a field. False by default.
     */
    rename?: boolean | undefined;
    /**
     * The accessible name of that field. `Rename <label>` by default.
     */
    renameLabel?: ((label: string) => string) | undefined;
};
