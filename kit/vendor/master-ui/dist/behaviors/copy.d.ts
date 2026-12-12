/**
 * @param {HTMLButtonElement} root The button with the `copy` class.
 * @param {CopyOptions} [options]
 * @returns {() => void} Removes the listener and empties the status.
 */
export function copy(root: HTMLButtonElement, options?: CopyOptions): () => void;
export type CopyOptions = {
    /**
     * What the status says once the value is on the clipboard, in the page's language. `Copied` by default.
     */
    label?: string | undefined;
    /**
     * How long the status holds its words, in milliseconds. 2000 by default.
     */
    duration?: number | undefined;
};
