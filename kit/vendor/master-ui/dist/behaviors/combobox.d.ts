/**
 * @typedef {object} ComboboxOptions
 * @property {boolean} [filter] Hide the options that do not hold what is typed. True by default; false when
 *   the page writes the matching options itself.
 * @property {string} [name] With several values: the name of the hidden input a new chip carries. The name
 *   the chips already carry by default.
 * @property {(text: string) => string} [removeLabel] With several values: the accessible name of a chip's
 *   remove button. `Remove <value>` by default.
 * @property {(values: string[]) => void} [draw] With several values: takes over writing the chips, called
 *   with the chosen values whenever they change.
 */
/**
 * @param {HTMLElement} root The element with the `combobox` class.
 * @param {ComboboxOptions} [options]
 * @returns {(() => void) & { value: string | string[] | null, query: string }} Removes everything the behavior
 *   added. Its `value` is what the chosen option stands for, or the list of them when the list is
 *   multiselectable; its `query` the text in the field.
 */
export function combobox(root: HTMLElement, { filter: filtering, name, removeLabel, draw }?: ComboboxOptions): (() => void) & {
    value: string | string[] | null;
    query: string;
};
export type ComboboxOptions = {
    /**
     * Hide the options that do not hold what is typed. True by default; false when
     * the page writes the matching options itself.
     */
    filter?: boolean | undefined;
    /**
     * With several values: the name of the hidden input a new chip carries. The name
     * the chips already carry by default.
     */
    name?: string | undefined;
    /**
     * With several values: the accessible name of a chip's
     * remove button. `Remove <value>` by default.
     */
    removeLabel?: ((text: string) => string) | undefined;
    /**
     * With several values: takes over writing the chips, called
     * with the chosen values whenever they change.
     */
    draw?: ((values: string[]) => void) | undefined;
};
