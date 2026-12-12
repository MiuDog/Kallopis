/**
 * @param {HTMLDialogElement} root The dialog with the `command` class.
 * @param {{ shortcut?: string | false, filter?: boolean }} [options] `shortcut`: the key that, with Command or
 *   Control, opens and closes the palette. `'k'` by default; `false` for none. `filter`: hide the options that
 *   do not hold what is typed. True by default; false when the page writes the matching options itself.
 * @returns {() => void} Removes everything the behavior added.
 */
export function command(root: HTMLDialogElement, { shortcut, filter: filtering }?: {
    shortcut?: string | false;
    filter?: boolean;
}): () => void;
