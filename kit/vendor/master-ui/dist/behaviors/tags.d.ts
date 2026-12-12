/**
 * @typedef {object} TagsOptions
 * @property {string[]} [delimiters] Keys that add the value as Enter does. `[',']` by default; `[]` leaves
 *   only Enter. Pasted text is split by them, by line breaks and by tabs.
 * @property {number} [max] How many values the field holds at most.
 * @property {(value: string) => boolean} [validate] Says whether a value may be added.
 * @property {string} [name] The name of the hidden input a new chip carries. The name the chips already
 *   carry by default; without either, a chip carries none.
 * @property {(text: string) => string} [removeLabel] The accessible name of a chip's remove button.
 *   `Remove <value>` by default.
 * @property {(values: string[]) => void} [draw] Takes over writing the chips: called with every value to
 *   show, in order, whenever they change.
 */
/**
 * @param {HTMLElement} root The input group with the `tags` class.
 * @param {TagsOptions} [options]
 * @returns {(() => void) & { value: string[] }} Removes everything the behavior added. Its `value` is the
 *   values, in order.
 */
export function tags(root: HTMLElement, { delimiters, max, validate, name, removeLabel, draw }?: TagsOptions): (() => void) & {
    value: string[];
};
export type TagsOptions = {
    /**
     * Keys that add the value as Enter does. `[',']` by default; `[]` leaves
     * only Enter. Pasted text is split by them, by line breaks and by tabs.
     */
    delimiters?: string[] | undefined;
    /**
     * How many values the field holds at most.
     */
    max?: number | undefined;
    /**
     * Says whether a value may be added.
     */
    validate?: ((value: string) => boolean) | undefined;
    /**
     * The name of the hidden input a new chip carries. The name the chips already
     * carry by default; without either, a chip carries none.
     */
    name?: string | undefined;
    /**
     * The accessible name of a chip's remove button.
     * `Remove <value>` by default.
     */
    removeLabel?: ((text: string) => string) | undefined;
    /**
     * Takes over writing the chips: called with every value to
     * show, in order, whenever they change.
     */
    draw?: ((values: string[]) => void) | undefined;
};
